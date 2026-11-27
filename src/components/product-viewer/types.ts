import type { Hotspot } from "@/content/products";

/** Common control surface for every stage (2D image, turntable, 3D model). */
export interface StageHandle {
  focus: (hotspot: Hotspot) => void;
  reset: () => void;
  zoomBy: (factor: number) => void;
}

export interface ModelStageHandle extends StageHandle {
  /** 0 = zipper closed, 1 = fully open. Only when the model ships a zipper clip. */
  setZipper: (t: number) => void;
}
