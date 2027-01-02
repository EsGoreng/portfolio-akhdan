import * as THREE from "three";
import {
  STAGE_ASSET_PATHS,
  STAGE_CAMERA_CONFIG,
  STAGE_LOADING_LABELS,
} from "@/config/stage3d";
import type { StageSceneController, StageSharedState } from "@/types/stage3d";
import {
  computePortraitZoomFactor,
  computeResponsiveFov,
  createCloudTexture,
  createInstancedCloudGeometry,
  type CloudPuff,
} from "../atmosphere";
import { disposeObject3D, type ThreeLoaders } from "../loaders";
import {
  createLibraryAcrylicMaterial,
  createLibraryBakedMaterial,
} from "../shaders";

export const LIB_W = 9.36;
export const LIB_WIN_Y0 = 1.35;
export const LIB_WIN_Y1 = 7.45;
export const LIB_WIN_Z0 = 0.45;
export const LIB_WIN_Z1 = 4.05;
export const LIB_WIN_CY = (LIB_WIN_Y0 + LIB_WIN_Y1) / 2;
export const LIB_WIN_CZ = (LIB_WIN_Z0 + LIB_WIN_Z1) / 2;
export const LIB_WIN_W = LIB_WIN_Z1 - LIB_WIN_Z0;
export const LIB_WINDOW_POS = new THREE.Vector3(-LIB_W, LIB_WIN_CY, LIB_WIN_CZ);
export const LIB_SUN_DIR = new THREE.Vector3(1.5, 0.2, 6.2)
  .sub(LIB_WINDOW_POS)
  .normalize();

export const LIB_ATLAS_NAMES = [
  "TexFloor",
  "TexRug",
  "TexWalls",
  "TexShelf",
  "TexBooks",
  "TexFurniture",
  "TexCredenza",
  "TexVinyl",
] as const;

export const LIB_CROSS_FIX = new Set<string>([
  "TexRug",
  "TexWalls",
  "TexShelf",
  "TexBooks",
  "TexFurniture",
  "TexCredenza",
]);

const LIBRARY_CLOUD_PUFFS: readonly CloudPuff[] = [
  [150, 145, 92, 0.3],
  [230, 112, 110, 0.38],
  [325, 130, 96, 0.32],
  [265, 152, 118, 0.28],
  [190, 160, 82, 0.24],
  [370, 155, 74, 0.2],
];

function createLibrarySkyAndClouds(cloudsEnabled: boolean, monochrome = false) {
  const group = new THREE.Group();
  const skyMat = new THREE.ShaderMaterial({
    uniforms: {
      uTop: { value: new THREE.Color(monochrome ? 0xc4c4c4 : 0xbacde3) },
      uMid: { value: new THREE.Color(monochrome ? 0xd9d9d9 : 0xd6e1ec) },
      uBot: { value: new THREE.Color(monochrome ? 0xebebeb : 0xecece8) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vWorldPos;
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uBot;
      void main() {
        vec3 dir = normalize(vWorldPos - cameraPosition);
        float h = clamp((dir.y - (-0.06)) / 0.30, 0.0, 1.0);
        vec3 c = mix(uBot, uMid, smoothstep(0.0, 0.52, h));
        c = mix(c, uTop, smoothstep(0.45, 1.0, h));
        gl_FragColor = vec4(c, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  });
  group.add(new THREE.Mesh(new THREE.SphereGeometry(120, 32, 24), skyMat));

  if (!cloudsEnabled) {
    return { group, cloudsMesh: null, cloudMat: null };
  }

  const cloudTex = createCloudTexture(
    LIBRARY_CLOUD_PUFFS,
    "255, 255, 255",
    "246, 250, 255"
  );

  const cloudCount = 12;
  const cloudGeo = new THREE.PlaneGeometry(1, 0.5);
  cloudGeo.rotateY(Math.PI / 2);
  const offsets = new Float32Array(cloudCount * 3);
  const scales = new Float32Array(cloudCount);
  const speeds = new Float32Array(cloudCount);
  const opacities = new Float32Array(cloudCount);
  const hash = (x: number, y: number) => {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  for (let i = 0; i < cloudCount; i++) {
    offsets[i * 3 + 0] = -LIB_W - 5.5 - hash(i, 1.1) * 7.5;
    offsets[i * 3 + 1] = 4.2 + hash(i, 2.3) * 6.0;
    offsets[i * 3 + 2] = -10.5 + (hash(i, 3.7) - 0.5) * 22.0;
    scales[i] = 4.5 + hash(i, 4.9) * 4.5;
    speeds[i] = 0.22 + hash(i, 6.1) * 0.36;
    opacities[i] = 0.22 + hash(i, 7.3) * 0.22;
  }

  const instGeo = createInstancedCloudGeometry(
    cloudGeo,
    offsets,
    scales,
    speeds,
    opacities
  );

  const cloudMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uCloudTex: { value: cloudTex },
      uCenterZ: { value: -10.5 },
      uRangeZ: { value: 14.0 },
    },
    vertexShader: `
      attribute vec3 aOffset;
      attribute float aScale;
      attribute float aSpeed;
      attribute float aOpacity;
      uniform float uTime;
      uniform float uCenterZ;
      uniform float uRangeZ;
      varying vec2 vUv;
      varying float vAlpha;
      void main() {
        vUv = uv;
        vAlpha = aOpacity;
        vec3 pos = aOffset;
        float relZ = mod((pos.z - uCenterZ) + uTime * aSpeed + uRangeZ, uRangeZ * 2.0) - uRangeZ;
        pos.z = uCenterZ + relZ;
        pos.y += sin(uTime * 0.22 + aOffset.x) * 0.12;
        vec3 worldPos = pos + position * aScale;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(worldPos, 1.0);
      }
    `,
    fragmentShader: `
      precision mediump float;
      uniform sampler2D uCloudTex;
      varying vec2 vUv;
      varying float vAlpha;
      void main() {
        vec4 tex = texture2D(uCloudTex, vUv);
        float alpha = tex.a * vAlpha;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(tex.rgb, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
  });

  const cloudsMesh = new THREE.Mesh(instGeo, cloudMat);
  cloudsMesh.frustumCulled = false;
  cloudsMesh.visible = cloudsEnabled;
  group.add(cloudsMesh);
  return { group, cloudsMesh, cloudMat };
}

function createLibraryGodRays(beamsEnabled: boolean) {
  const group = new THREE.Group();
  const pos: number[] = [];
  const uv: number[] = [];
  const end = LIB_SUN_DIR.clone().multiplyScalar(14.0);
  const yBands: [number, number][] = [
    [LIB_WIN_Y0 + 0.14, LIB_WIN_CY - 0.12],
    [LIB_WIN_CY + 0.12, LIB_WIN_Y1 - 0.14],
  ];
  for (const [ya, yb] of yBands) {
    for (let i = 0; i < 6; i++) {
      const z = LIB_WIN_Z0 + 0.22 + i * ((LIB_WIN_W - 0.44) / 5);
      const a: [number, number, number] = [-LIB_W + 0.08, ya, z];
      const b: [number, number, number] = [-LIB_W + 0.08, yb, z];
      const c: [number, number, number] = [a[0] + end.x, a[1] + end.y, z + end.z];
      const d: [number, number, number] = [b[0] + end.x, b[1] + end.y, z + end.z];
      pos.push(...a, ...c, ...b, ...b, ...c, ...d);
      uv.push(0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));

  const beamMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vW;
      void main() {
        vUv = uv;
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,
    fragmentShader: `
      precision mediump float;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vW;
      void main() {
        float edge = smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.78, 1.0, vUv.y));
        float shimmer = 0.78 + 0.14 * sin(vUv.y * 12.0 + vW.z * 2.2 + uTime * 0.35)
                             + 0.08 * sin(vUv.x * 7.0 - uTime * 0.22);
        float startFade = smoothstep(0.02, 0.18, vUv.x);
        float fade = startFade * (1.0 - smoothstep(0.12, 0.96, vUv.x))
                   * smoothstep(0.0, 0.7, vW.y)
                   * smoothstep(1.8, 5.5, distance(cameraPosition, vW));
        gl_FragColor = vec4(vec3(1.0, 0.90, 0.68), edge * shimmer * fade * 0.052);
      }
    `,
  });
  const rays = new THREE.Mesh(g, beamMat);
  rays.frustumCulled = false;
  group.add(rays);
  group.visible = beamsEnabled;
  return { group, beamMat };
}

export interface LibrarySceneOptions {
  monochrome?: boolean;
}

/**
 * Create the library showcase 3D scene controller (baked library, vinyl spinner, sky, god rays).
 */
export function createLibraryScene(
  loaders: ThreeLoaders,
  initialState: StageSharedState,
  options?: LibrarySceneOptions
): StageSceneController {
  const monochrome = Boolean(options?.monochrome);
  const cfg = STAGE_CAMERA_CONFIG.library;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(
    monochrome ? 0xc8c8c8 : cfg.backgroundColor
  );

  const cameraRig = new THREE.Group();
  const camBase: { x: number; y: number; z: number } = { ...cfg.base };
  let baseFov: number = cfg.initialFov;
  let mobileZoomOutZ = 0;
  let smoothPitch = 0;

  cameraRig.position.set(
    camBase.x,
    camBase.y + cfg.scrollRange.y * 0.5,
    camBase.z + cfg.scrollRange.z * 0.5
  );
  scene.add(cameraRig);

  const camera = new THREE.PerspectiveCamera(
    cfg.initialFov,
    16 / 9,
    cfg.near,
    cfg.far
  );
  cameraRig.add(camera);

  const libraryFogUniform = { value: 1.0 };
  const skyClouds = createLibrarySkyAndClouds(
    initialState.cloudsEnabled,
    monochrome
  );
  scene.add(skyClouds.group);
  const godRays = initialState.beamsEnabled
    ? createLibraryGodRays(true)
    : null;
  if (godRays) {
    scene.add(godRays.group);
  }

  let vinylSpinner: THREE.Object3D | null = null;
  let disposed = false;

  const syncFov = () => {
    const aspect = camera.aspect || 16 / 9;
    camera.fov = computeResponsiveFov(
      aspect,
      baseFov,
      cfg.mobileZoomOut.fovExponent,
      cfg.mobileZoomOut.fovMax
    );
    mobileZoomOutZ =
      cfg.mobileZoomOut.zOffset * computePortraitZoomFactor(aspect);
    camera.updateProjectionMatrix();
  };

  return {
    id: "library",
    scene,
    camera,

    async load(onProgress) {
      const atlasMap: Record<string, THREE.Texture> = {};
      const [gltf] = await Promise.all([
        loaders.loadGltfAsync(STAGE_ASSET_PATHS.library.model).then((g) => {
          onProgress?.(STAGE_LOADING_LABELS.libraryModel);
          return g;
        }),
        ...LIB_ATLAS_NAMES.map(async (name) => {
          atlasMap[name] = await loaders.loadTextureAsync(
            `${STAGE_ASSET_PATHS.library.texturesDir}/${name}.webp`,
            THREE.NoColorSpace
          );
          onProgress?.(STAGE_LOADING_LABELS.libraryAtlas);
        }),
      ]);
      if (disposed) return;

      const acrylicMat = createLibraryAcrylicMaterial(monochrome);
      const bakedMatCache: Record<string, THREE.ShaderMaterial> = {};
      const getBakedMat = (name: string) => {
        if (!bakedMatCache[name]) {
          bakedMatCache[name] = createLibraryBakedMaterial(
            atlasMap[name],
            LIB_CROSS_FIX.has(name),
            libraryFogUniform,
            monochrome
          );
        }
        return bakedMatCache[name];
      };

      gltf.scene.traverse((obj) => {
        if ((obj as THREE.Camera).isCamera) {
          camBase.x = obj.position.x;
          camBase.y = obj.position.y;
          camBase.z = obj.position.z;
          const camObj = obj as THREE.PerspectiveCamera;
          if (camObj.fov) {
            baseFov = camObj.fov;
            syncFov();
          }
          return;
        }
        if (!(obj as THREE.Mesh).isMesh) return;
        const mesh = obj as THREE.Mesh;
        const mat = mesh.material as THREE.Material | undefined;
        const matName = mat?.name ?? "";
        if (
          mesh.name.includes("AcrylicCover") ||
          matName.includes("AcrylicCover")
        ) {
          mesh.material = acrylicMat;
          return;
        }
        if (
          mesh.name.includes("Vinyl_Spinner") ||
          matName.includes("TexVinyl")
        ) {
          mesh.material = getBakedMat("TexVinyl");
          vinylSpinner = mesh;
          return;
        }
        for (const name of LIB_ATLAS_NAMES) {
          if (mesh.name.includes(name) || matName.includes(name)) {
            mesh.material = getBakedMat(name);
            break;
          }
        }
      });

      scene.add(gltf.scene);
    },

    resize(aspect) {
      camera.aspect = aspect;
      syncFov();
    },

    update(dt, elapsedAtmo, state, pointer) {
      if (!state.prefersReducedMotion) {
        if (state.cloudsEnabled && skyClouds.cloudMat) {
          skyClouds.cloudMat.uniforms.uTime.value = elapsedAtmo;
        }
        if (state.beamsEnabled && godRays) {
          godRays.beamMat.uniforms.uTime.value = elapsedAtmo;
        }
        if (vinylSpinner) {
          vinylSpinner.rotation.y -= dt * 0.9;
        }
      }

      const rigLerp = 1 - Math.exp(-dt * 11.0);
      const centered = state.libraryScrollProgress - 0.5;
      const targetX = camBase.x - centered * cfg.scrollRange.x;
      const targetY = camBase.y - centered * cfg.scrollRange.y;
      const targetZ = camBase.z - centered * cfg.scrollRange.z;
      const targetPitch =
        THREE.MathUtils.degToRad(cfg.scrollRange.pitchDeg) * centered;

      cameraRig.position.x += (targetX - cameraRig.position.x) * rigLerp;
      cameraRig.position.y += (targetY - cameraRig.position.y) * rigLerp;
      cameraRig.position.z += (targetZ - cameraRig.position.z) * rigLerp;
      smoothPitch += (targetPitch - smoothPitch) * rigLerp;

      camera.position.set(
        pointer.smoothOffsetX,
        pointer.smoothOffsetY,
        mobileZoomOutZ
      );
      camera.rotation.set(
        pointer.smoothRotX + smoothPitch,
        pointer.smoothRotY,
        0,
        "YXZ"
      );
    },

    dispose() {
      disposed = true;
      disposeObject3D(scene);
    },
  };
}
