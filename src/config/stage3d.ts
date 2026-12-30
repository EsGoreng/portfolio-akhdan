export const STAGE_ASSET_PATHS = {
  dracoDecoder: "/draco/",
  workspace: {
    roomModel: "/assets_3d/ruangan_baked.glb",
    characterModel: "/assets_3d/udin_rigged.glb",
    characterTexture: "/assets_3d/textures/TexUdin.webp",
    texturesDir: "/assets_3d/textures",
  },
  library: {
    model: "/assets_3d/library/library_baked.glb",
    texturesDir: "/assets_3d/library/textures",
  },
} as const;

export const STAGE_LOADING_LABELS = {
  workspaceAtlas: "Lorem ipsum dolor sit amet...",
  workspaceCharacterTex: "Consectetur adipiscing elit...",
  workspaceRoomModel: "Sed do eiusmod tempor...",
  workspaceCharacterModel: "Ut labore et dolore...",
  libraryAtlas: "Duis aute irure dolor...",
  libraryModel: "Excepteur sint occaecat...",
  warmingUp: "Menyiapkan tampilan 3D...",
} as const;

export const STAGE_CAMERA_CONFIG = {
  workspace: {
    defaultDropY: -0.58,
    base: { x: 0.0, y: 4.18 - 0.58, z: 14.3 },
    scrollRange: { x: 0.0, y: 0.56, z: 2.65, fovDelta: 2.5, pitchDeg: -0.9 },
    initialFov: 48.7,
    near: 0.1,
    far: 180,
    backgroundColor: 0xc7bfb1,
  },
  library: {
    base: { x: 0.0, y: 4.12 - 0.45, z: 16.0 },
    scrollRange: { x: 0.0, y: 2.35, z: 1.85, pitchDeg: 1.1 },
    initialFov: 48.7,
    near: 0.1,
    far: 200,
    backgroundColor: 0xc8beac,
  },
} as const;

export const WEBGL_TEXT_REVEAL_CONFIG = {
  baseOpacity: 0.22,
  spread: 0.72,
  charWindow: 8.0,
  startVh: 0.9,
  endVhDesktop: 0.0,
  endVhMobile: 0.35,
} as const;
