"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import type { Hotspot, ProductModel } from "@/content/products";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { ModelStageHandle } from "./types";

interface ModelStageProps {
  model: ProductModel;
  labels: Dictionary["viewer"];
  onZipperAvailable?: (available: boolean) => void;
  ref?: Ref<ModelStageHandle>;
}

type Vec3 = [number, number, number];

/**
 * Real-time 3D stage for GLB/GLTF garments (three.js).
 *
 * - three.js and the model are imported only when this stage mounts, i.e.
 *   after the customer chooses "View in 3D".
 * - Studio lighting: image-based environment for soft reflections, a warm key
 *   light that slowly orbits (moving highlights, live shadows), a cool fill
 *   and a rim light; a contact-shadow floor.
 * - Material pass: fabrics are kept matte (high roughness, sheen when the
 *   material supports it); metal parts named zip/zipper/slider/pull are made
 *   metallic; embroidery stays satin-matte. No plastic gloss.
 * - Orbit controls: horizontal 360°, limited vertical tilt, wheel / pinch
 *   zoom, damping. Hotspots move the camera to a detail; reset returns.
 * - If the GLB contains the zipper clip named in the registry, `setZipper(t)`
 *   scrubs it (0 closed → 1 open).
 */
export function ModelStage({ model, labels, onZipperAvailable, ref }: ModelStageProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const api = useRef<ModelStageHandle | null>(null);
  const zipperCb = useRef(onZipperAvailable);
  useEffect(() => {
    zipperCb.current = onZipperAvailable;
  });

  useImperativeHandle(
    ref,
    () => ({
      focus: (h: Hotspot) => api.current?.focus(h),
      reset: () => api.current?.reset(),
      zoomBy: (f: number) => api.current?.zoomBy(f),
      setZipper: (t: number) => api.current?.setZipper(t),
    }),
    [],
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      try {
        const THREE = await import("three");
        const [{ OrbitControls }, { GLTFLoader }, { RoomEnvironment }] = await Promise.all([
          import("three/examples/jsm/controls/OrbitControls.js"),
          import("three/examples/jsm/loaders/GLTFLoader.js"),
          import("three/examples/jsm/environments/RoomEnvironment.js"),
        ]);
        if (disposed) return;

        const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowMap;
        host.appendChild(renderer.domElement);
        renderer.domElement.style.touchAction = "none";

        const scene = new THREE.Scene();
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = envTexture;
        scene.environmentIntensity = 0.55;

        const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 100);
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.08;
        controls.enablePan = false;
        controls.minPolarAngle = Math.PI * 0.18;
        controls.maxPolarAngle = Math.PI * 0.82;
        controls.rotateSpeed = 0.7;

        // Studio lights
        const key = new THREE.DirectionalLight(0xfff1e6, 2.4);
        key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024);
        key.shadow.radius = 6;
        key.shadow.bias = -0.0004;
        const fill = new THREE.DirectionalLight(0xdfe6ff, 0.55);
        const rim = new THREE.DirectionalLight(0xffd9de, 1.3);
        scene.add(key, key.target, fill, rim, new THREE.HemisphereLight(0xffffff, 0x2a1418, 0.25));

        const gltf = await new GLTFLoader().loadAsync(model.src);
        if (disposed) {
          renderer.dispose();
          return;
        }
        const root = gltf.scene;

        root.traverse((object) => {
          const mesh = object as import("three").Mesh;
          if (!mesh.isMesh) return;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const material of materials) {
            const m = material as import("three").MeshStandardMaterial & Partial<import("three").MeshPhysicalMaterial>;
            if (!("roughness" in m)) continue;
            const name = `${m.name} ${mesh.name}`.toLowerCase();
            if (/zip|zipper|slider|pull|metal|hardware/.test(name)) {
              m.metalness = 0.95;
              m.roughness = 0.26;
              m.envMapIntensity = 1.3;
            } else if (/embroid|sakura|thread|stitch/.test(name)) {
              m.metalness = 0;
              m.roughness = Math.max(0.5, m.roughness ?? 0.5);
              m.envMapIntensity = 0.9;
            } else {
              m.metalness = 0;
              m.roughness = Math.max(0.72, m.roughness ?? 0.8);
              m.envMapIntensity = 0.5;
              if (m.isMeshPhysicalMaterial) {
                m.sheen = 0.6;
                m.sheenRoughness = 0.8;
                m.sheenColor = new THREE.Color(0xffffff).lerp(m.color ?? new THREE.Color(1, 1, 1), 0.5);
              }
            }
            m.needsUpdate = true;
          }
        });

        // Normalise: centre on the origin, stand on the floor.
        const bounds = new THREE.Box3().setFromObject(root);
        const size = bounds.getSize(new THREE.Vector3());
        const center = bounds.getCenter(new THREE.Vector3());
        root.position.sub(center);
        root.position.y += size.y / 2;
        scene.add(root);
        const radius = Math.max(size.x, size.y, size.z) * 0.62;
        const lookAt = new THREE.Vector3(0, size.y / 2, 0);

        const floor = new THREE.Mesh(
          new THREE.CircleGeometry(radius * 3, 48),
          new THREE.ShadowMaterial({ opacity: 0.28 }),
        );
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        scene.add(floor);

        key.shadow.camera.left = key.shadow.camera.bottom = -radius * 2;
        key.shadow.camera.right = key.shadow.camera.top = radius * 2;
        key.shadow.camera.far = radius * 12;
        fill.position.set(-radius * 3, radius * 1.5, radius * 2);
        rim.position.set(0, radius * 2.5, -radius * 3.5);

        const distance = (radius / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) * 1.05;
        controls.minDistance = distance * 0.28;
        controls.maxDistance = distance * 1.8;
        const home = { target: lookAt.clone(), position: new THREE.Vector3(0, size.y * 0.55, distance) };
        camera.position.copy(home.position);
        controls.target.copy(home.target);
        controls.update();

        // Zipper animation clip (optional)
        let mixer: import("three").AnimationMixer | null = null;
        let zipperAction: import("three").AnimationAction | null = null;
        const clip = model.zipperClip ? gltf.animations.find((a) => a.name === model.zipperClip) : undefined;
        if (clip) {
          mixer = new THREE.AnimationMixer(root);
          zipperAction = mixer.clipAction(clip);
          zipperAction.play();
          zipperAction.paused = true;
          zipperAction.time = 0;
          mixer.update(0);
        }
        zipperCb.current?.(!!clip);

        // Camera tween (focus / reset / zoom)
        let tween: { from: [Vec3, Vec3]; to: [Vec3, Vec3]; t: number; d: number } | null = null;
        const tweenTo = (target: import("three").Vector3, position: import("three").Vector3) => {
          tween = {
            from: [controls.target.toArray() as Vec3, camera.position.toArray() as Vec3],
            to: [target.toArray() as Vec3, position.toArray() as Vec3],
            t: 0,
            d: reduce ? 0.001 : 0.9,
          };
        };

        api.current = {
          focus: (h) => {
            if (!h.position3d) return;
            const target = new THREE.Vector3(...h.position3d).add(root.position);
            const dir = camera.position.clone().sub(controls.target).normalize();
            tweenTo(target, target.clone().add(dir.multiplyScalar(distance / h.zoom)));
          },
          reset: () => tweenTo(home.target, home.position),
          zoomBy: (f) => {
            const dir = camera.position.clone().sub(controls.target);
            const len = THREE.MathUtils.clamp(dir.length() / f, controls.minDistance, controls.maxDistance);
            tweenTo(controls.target.clone(), controls.target.clone().add(dir.setLength(len)));
          },
          setZipper: (t) => {
            if (!mixer || !zipperAction || !clip) return;
            zipperAction.time = THREE.MathUtils.clamp(t, 0, 1) * clip.duration;
            mixer.update(0);
          },
        };

        const resize = () => {
          const { clientWidth: w, clientHeight: h } = host;
          if (!w || !h) return;
          renderer.setSize(w, h, false);
          renderer.domElement.style.width = "100%";
          renderer.domElement.style.height = "100%";
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        const observer = new ResizeObserver(resize);
        observer.observe(host);
        resize();

        const timer = new THREE.Timer();
        let elapsed = 0;
        let frame = 0;
        const ease = (x: number) => 1 - Math.pow(1 - x, 3);
        const loop = (now: number) => {
          timer.update(now);
          const dt = Math.min(timer.getDelta(), 0.05);
          elapsed += dt;
          if (!reduce) {
            // Slowly orbiting key light → moving highlights and shadows.
            const a = elapsed * 0.18;
            key.position.set(Math.cos(a) * radius * 3, radius * 3.2, Math.sin(a) * radius * 3 + radius * 1.5);
          } else {
            key.position.set(radius * 2.5, radius * 3.2, radius * 2.5);
          }
          key.target.position.copy(lookAt);
          if (tween) {
            tween.t = Math.min(1, tween.t + dt / tween.d);
            const k = ease(tween.t);
            controls.target.fromArray(tween.from[0]).lerp(new THREE.Vector3(...tween.to[0]), k);
            camera.position.fromArray(tween.from[1]).lerp(new THREE.Vector3(...tween.to[1]), k);
            if (tween.t >= 1) tween = null;
          }
          controls.update();
          renderer.render(scene, camera);
          frame = requestAnimationFrame(loop);
        };
        const onVisibility = () => {
          cancelAnimationFrame(frame);
          if (!document.hidden) {
            timer.reset();
            frame = requestAnimationFrame(loop);
          }
        };
        document.addEventListener("visibilitychange", onVisibility);
        frame = requestAnimationFrame(loop);
        setStatus("ready");

        cleanup = () => {
          cancelAnimationFrame(frame);
          document.removeEventListener("visibilitychange", onVisibility);
          observer.disconnect();
          controls.dispose();
          timer.dispose();
          scene.traverse((object) => {
            const mesh = object as import("three").Mesh;
            if (!mesh.isMesh) return;
            mesh.geometry.dispose();
            const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            materials.forEach((m) => m.dispose());
          });
          envTexture.dispose();
          pmrem.dispose();
          renderer.dispose();
          renderer.domElement.remove();
          api.current = null;
        };
      } catch (error) {
        console.error("[ELYSIUM] 3D viewer failed to load", error);
        if (!disposed) setStatus("error");
      }
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, [model.src, model.zipperClip]);

  return (
    <div className="relative h-full w-full">
      <div ref={hostRef} className="absolute inset-0" aria-label={labels.rotateHint} role="img" />
      {status !== "ready" && (
        <div
          className="type-eyebrow absolute inset-0 flex items-center justify-center text-muted-foreground"
          aria-live="polite"
        >
          {status === "loading" ? labels.loading3d : labels.error3d}
        </div>
      )}
    </div>
  );
}
