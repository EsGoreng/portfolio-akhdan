import type * as THREE from "three";

export type SceneId = "workspace" | "library" | "outdoor" | "none";

export interface StageSharedState {
  parallaxEnabled: boolean;
  parallaxScale: number;
  particlesEnabled: boolean;
  cloudsEnabled: boolean;
  beamsEnabled: boolean;
  scrollProgress: number;
  libraryScrollProgress: number;
  outdoorScrollProgress: number;
  activeStageScene: SceneId;
  stageRenderActive: boolean;
  introOffsetZ: number;
  introFovOffset: number;
  prefersReducedMotion: boolean;
}

export interface PointerOffset {
  smoothRotX: number;
  smoothRotY: number;
  smoothOffsetX: number;
  smoothOffsetY: number;
}

export interface StageSceneController {
  readonly id: Exclude<SceneId, "none">;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  load: (onProgress?: (label: string) => void) => Promise<void>;
  update: (
    dt: number,
    elapsedAtmo: number,
    state: StageSharedState,
    pointer: PointerOffset
  ) => void;
  resize: (aspect: number, state: StageSharedState) => void;
  dispose: () => void;
}
