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
  outdoor: {
    model: "/assets_3d/outdoor/outdoor_baked.glb",
    texturesDir: "/assets_3d/outdoor/textures",
    leafTexture: "/assets_3d/outdoor/textures/LeafCluster.webp",
  },
} as const;

export const STAGE_LOADING_LABELS = {
  workspaceAtlas: "Waking up the desk lamp...",
  workspaceCharacterTex: "Choosing a decent outfit...",
  workspaceRoomModel: "Straightening the bookshelf...",
  workspaceCharacterModel: "Pulling up a comfortable chair...",
  libraryAtlas: "Dusting off a few favorite books...",
  libraryModel: "Spinning up a vinyl record...",
  outdoorAtlas: "Opening the curtains...",
  outdoorLeaf: "Catching a bit of fresh air...",
  outdoorModel: "Letting the sunlight in...",
  warmingUp: "Almost ready, just a moment...",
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
    mobileZoomOut: { zOffset: 1.8, fovExponent: 0.15, fovMax: 62 },
    initialFov: 48.7,
    near: 0.1,
    far: 200,
    backgroundColor: 0xc8beac,
  },
  outdoor: {
    base: { x: -2.9, y: 3.6, z: -15.5 },
    target: { x: 3.5, y: 1.23, z: -61.0 },
    scrollRange: { x: 0.45, y: 1.05, z: 3.0, pitchDeg: 0.85 },
    mobileZoomOut: { xOffset: -1.8, zOffset: 4.0, fovExponent: 0.22, fovMax: 52 },
    initialFov: 35.0,
    near: 0.2,
    far: 900,
    backgroundColor: 0xefe8d4,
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
