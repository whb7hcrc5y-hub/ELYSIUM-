"use client";

import { useEffect } from "react";

/** Registers /sw.js in production builds (dev HMR and SW caching don't mix). */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then(() => navigator.serviceWorker.ready)
      .then((registration) => registration.active?.postMessage({ type: "cache-page", url: location.pathname }))
      .catch(() => {
        // Registration can fail in private modes; the site works without it.
      });
  }, []);
  return null;
}
