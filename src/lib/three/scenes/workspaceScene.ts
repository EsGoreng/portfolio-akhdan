import * as THREE from "three";
import {
  STAGE_ASSET_PATHS,
  STAGE_CAMERA_CONFIG,
  STAGE_LOADING_LABELS,
} from "@/config/stage3d";
import type { StageSceneController, StageSharedState } from "@/types/stage3d";
import { createCloudTexture, type CloudPuff } from "../atmosphere";
import { disposeObject3D, type ThreeLoaders } from "../loaders";
import { createBakedRoomMaterial } from "../shaders";

export const WORKSPACE_ATLAS_NAMES = [
  "TexFloor",
  "TexWalls",
  "TexLemari",
  "TexMejaKursi",
  "TexProps",
] as const;

export const WORKSPACE_CROSS_FIX_SET = new Set<string>([
  "TexWalls",
  "TexLemari",
  "TexProps",
]);

export interface BonePoseEntry {
  node: THREE.Bone;
  base: THREE.Quaternion;
}

const WORKSPACE_CLOUD_PUFFS: readonly CloudPuff[] = [
  [150, 145, 92, 0.45],
  [230, 112, 110, 0.56],
  [325, 130, 96, 0.48],
  [265, 152, 118, 0.42],
  [190, 160, 82, 0.35],
  [370, 155, 74, 0.32],
];

const BONE_MAP_LOOKUP: Record<string, string> = {
  spine: "spine",
  chest: "chest",
  neck: "neck",
  head: "head",
  "clavicle.L": "clavicleL",
  clavicleL: "clavicleL",
  "clavicle.R": "clavicleR",
  clavicleR: "clavicleR",
  hair_back: "hair_back",
  "hair_side.L": "hair_sideL",
  hair_sideL: "hair_sideL",
  "hair_side.R": "hair_sideR",
  hair_sideR: "hair_sideR",
};

function createSkyAndClouds() {
  const group = new THREE.Group();

  const skyMat = new THREE.ShaderMaterial({
    uniforms: {
      uTop: { value: new THREE.Color(0xc2d5e6) },
      uMid: { value: new THREE.Color(0xdee8f0) },
      uBot: { value: new THREE.Color(0xf3eee4) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uBot;
      void main() {
        vec3 c = mix(uBot, uMid, smoothstep(0.05, 0.55, vUv.y));
        c = mix(c, uTop, smoothstep(0.45, 0.98, vUv.y));
        gl_FragColor = vec4(c, 1.0);
      }
    `,
    depthWrite: false,
  });
  const skyMesh = new THREE.Mesh(new THREE.PlaneGeometry(52, 26), skyMat);
  skyMesh.position.set(0, 5.5, -14);
  group.add(skyMesh);

  const cloudTex = createCloudTexture(
    WORKSPACE_CLOUD_PUFFS,
    "255, 250, 240",
    "250, 242, 228"
  );

  const cloudCount = 18;
  const cloudGeo = new THREE.PlaneGeometry(1, 0.5);
  const offsets = new Float32Array(cloudCount * 3);
  const scales = new Float32Array(cloudCount);
  const speeds = new Float32Array(cloudCount);
  const opacities = new Float32Array(cloudCount);

  for (let i = 0; i < cloudCount; i++) {
    offsets[i * 3 + 0] = (Math.random() - 0.5) * 34;
    offsets[i * 3 + 1] = 2.6 + Math.random() * 6.4;
    offsets[i * 3 + 2] = -3.2 - Math.random() * 8.5;
    scales[i] = 5.5 + Math.random() * 6.5;
    speeds[i] = 0.25 + Math.random() * 0.45;
    opacities[i] = 0.45 + Math.random() * 0.42;
  }

  const instGeo = new THREE.InstancedBufferGeometry();
  instGeo.index = cloudGeo.index;
  instGeo.attributes.position = cloudGeo.attributes.position;
  instGeo.attributes.uv = cloudGeo.attributes.uv;
  instGeo.setAttribute("aOffset", new THREE.InstancedBufferAttribute(offsets, 3));
  instGeo.setAttribute("aScale", new THREE.InstancedBufferAttribute(scales, 1));
  instGeo.setAttribute("aSpeed", new THREE.InstancedBufferAttribute(speeds, 1));
  instGeo.setAttribute("aOpacity", new THREE.InstancedBufferAttribute(opacities, 1));

  const cloudMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uCloudTex: { value: cloudTex },
      uRangeX: { value: 20.0 },
    },
    vertexShader: `
      attribute vec3 aOffset;
      attribute float aScale;
      attribute float aSpeed;
      attribute float aOpacity;
      uniform float uTime;
      uniform float uRangeX;
      varying vec2 vUv;
      varying float vAlpha;
      void main() {
        vUv = uv;
        vAlpha = aOpacity;
        vec3 pos = aOffset;
        pos.x = mod(pos.x + uTime * aSpeed + uRangeX, uRangeX * 2.0) - uRangeX;
        pos.y += sin(uTime * 0.22 + aOffset.z) * 0.16;
        vec3 worldPos = pos + vec3(position.xy * aScale, 0.0);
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
  group.add(cloudsMesh);

  return { group, cloudsMesh, cloudMat };
}

function createVolumetricGodRays() {
  const group = new THREE.Group();
  const dir = new THREE.Vector3(-14, -20, 12).normalize();

  const beamMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0xffe6be) },
      uOpacity: { value: 0.044 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying float vX;
      void main() {
        vUv = uv;
        vX = position.x;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision mediump float;
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying float vX;

      void main() {
        if (vX < -9.32) discard;
        float wallFade = smoothstep(-9.32, -8.25, vX);
        float edge = smoothstep(0.0, 0.34, vUv.x) * (1.0 - smoothstep(0.66, 1.0, vUv.x));
        float fade = smoothstep(0.0, 0.10, vUv.y) * pow(max(1.0 - vUv.y, 0.0), 1.15);
        float shimmer = 0.86 + 0.14 * sin(vUv.x * 14.0 + uTime * 0.35);
        float alpha = edge * fade * wallFade * shimmer * uOpacity;
        if (alpha < 0.001) discard;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  const panes: [number, number][] = [
    [-6.53, -5.37],
    [-5.29, -4.13],
    [-2.65, -1.37],
    [-1.29, -0.04],
    [0.04, 1.29],
    [1.37, 2.65],
    [4.13, 5.29],
    [5.37, 6.53],
  ];
  for (const [x1, x2] of panes) {
    for (const y of [3.0, 5.0, 6.9]) {
      const a = new THREE.Vector3(x1, y, 0.08);
      const b = new THREE.Vector3(x2, y, 0.08);
      const t = -y / dir.y;
      const c = b.clone().addScaledVector(dir, t);
      const d = a.clone().addScaledVector(dir, t);
      const g = new THREE.BufferGeometry();
      g.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(
          [
            a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z,
            a.x, a.y, a.z, c.x, c.y, c.z, d.x, d.y, d.z,
          ],
          3
        )
      );
      g.setAttribute(
        "uv",
        new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)
      );
      const mesh = new THREE.Mesh(g, beamMat);
      mesh.frustumCulled = false;
      group.add(mesh);
    }
  }

  const hazeMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(0xfff0d4) },
      uOpacity: { value: 0.135 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision mediump float;
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        vec2 d = (vUv - vec2(0.45, 0.52)) * vec2(1.12, 1.28);
        float radial = exp(-dot(d, d) * 1.9);
        float edgeX = smoothstep(0.0, 0.30, vUv.x) * (1.0 - smoothstep(0.70, 1.0, vUv.x));
        float edgeY = smoothstep(0.0, 0.24, vUv.y) * (1.0 - smoothstep(0.76, 1.0, vUv.y));
        float alpha = radial * edgeX * edgeY * uOpacity;
        if (alpha < 0.001) discard;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const hazePlane = new THREE.Mesh(new THREE.PlaneGeometry(18.6, 9.7), hazeMat);
  hazePlane.position.set(0, 4.9, 0.22);
  group.add(hazePlane);

  return { group, beamMat };
}

function createUdinShadowDisc(): THREE.Mesh {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 14, 128, 128, 120);
    g.addColorStop(0, "rgba(38, 28, 18, 0.36)");
    g.addColorStop(0.55, "rgba(38, 28, 18, 0.14)");
    g.addColorStop(1, "rgba(38, 28, 18, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }

  const tex = new THREE.CanvasTexture(c);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 1.9),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0.0, 0.012, 2.95);
  return mesh;
}

function prepareSmoothClip(rawClip: THREE.AnimationClip): THREE.AnimationClip {
  const clip = rawClip.clone();
  let minT = Infinity;
  for (const tr of clip.tracks) {
    if (tr.times.length && tr.times[0] < minT) minT = tr.times[0];
  }
  if (minT > 0 && Number.isFinite(minT)) {
    for (const tr of clip.tracks) {
      for (let i = 0; i < tr.times.length; i++) {
        tr.times[i] = Math.max(0, tr.times[i] - minT);
      }
    }
    clip.resetDuration();
  }
  for (const tr of clip.tracks) {
    if (tr.ValueTypeName === "vector" && tr.times.length > 2) {
      tr.setInterpolation(THREE.InterpolateSmooth);
    }
  }
  return clip;
}

function restoreUdinBasePose(bones: Record<string, BonePoseEntry>) {
  for (const key in bones) {
    bones[key].node.quaternion.copy(bones[key].base);
  }
}

function snapshotUdinBasePose(bones: Record<string, BonePoseEntry>) {
  for (const key in bones) {
    bones[key].base.copy(bones[key].node.quaternion);
  }
}

const _idleEuler = new THREE.Euler(0, 0, 0, "YXZ");
const _idleQuat = new THREE.Quaternion();

function applyUdinOrganicIdle(
  bones: Record<string, BonePoseEntry>,
  t: number,
  parallaxEnabled: boolean,
  smoothOffsetX: number,
  smoothOffsetY: number
) {
  const addRot = (key: string, rx: number, ry: number, rz: number) => {
    const b = bones[key];
    if (!b) return;
    _idleEuler.set(rx, ry, rz, "YXZ");
    _idleQuat.setFromEuler(_idleEuler);
    b.node.quaternion.multiply(_idleQuat);
  };

  const breath = Math.sin(t * 1.12);
  const sway = Math.sin(t * 0.41);
  const swayLag = Math.sin(t * 0.41 - 0.55);

  addRot("spine", breath * 0.008, sway * 0.007, sway * 0.01);
  addRot("chest", breath * 0.015, swayLag * 0.009, -swayLag * 0.007);
  addRot("clavicleL", 0, 0, breath * 0.009);
  addRot("clavicleR", 0, 0, -breath * 0.009);

  const lookYaw = parallaxEnabled ? smoothOffsetX * 0.14 : 0;
  const lookPitch = parallaxEnabled ? -smoothOffsetY * 0.1 : 0;
  const yaw = Math.sin(t * 0.37) * 0.036 + Math.sin(t * 0.19) * 0.02 + lookYaw;
  const pitch = Math.sin(t * 0.53) * 0.015 - breath * 0.005 + lookPitch;
  const tilt = Math.sin(t * 0.29) * 0.014;

  addRot("neck", pitch * 0.4, yaw * 0.4, tilt * 0.35);
  addRot("head", pitch * 0.6, yaw * 0.6, tilt * 0.6);

  const hLag = Math.sin(t * 0.37 - 0.7) * 0.018;
  addRot("hair_back", pitch * 0.3, 0, hLag * 0.5);
  addRot("hair_sideL", Math.sin(t * 0.48) * 0.011, 0, hLag);
  addRot("hair_sideR", Math.sin(t * 0.48 + 0.4) * 0.011, 0, -hLag);
}

/**
 * Create the hero workspace 3D scene controller (room, rigged character, sky, god rays).
 */
export function createWorkspaceScene(
  loaders: ThreeLoaders,
  initialState: StageSharedState
): StageSceneController {
  const cfg = STAGE_CAMERA_CONFIG.workspace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(cfg.backgroundColor);

  const cameraRig = new THREE.Group();
  scene.add(cameraRig);
  const camera = new THREE.PerspectiveCamera(
    cfg.initialFov,
    16 / 9,
    cfg.near,
    cfg.far
  );
  cameraRig.add(camera);

  const camBase: { x: number; y: number; z: number } = { ...cfg.base };
  let blenderBaseFov: number = cfg.initialFov;
  let responsiveBaseFov: number = cfg.initialFov;
  let smoothFov: number = cfg.initialFov;
  let smoothScrollPitch = 0;

  cameraRig.position.set(
    camBase.x,
    camBase.y,
    camBase.z + initialState.introOffsetZ
  );

  const roomFogUniform = { value: 1.0 };
  const skyClouds = createSkyAndClouds();
  scene.add(skyClouds.group);
  const godRays = createVolumetricGodRays();
  scene.add(godRays.group);
  scene.add(createUdinShadowDisc());

  let mixer: THREE.AnimationMixer | null = null;
  const actions: Record<string, THREE.AnimationAction> = {};
  let currentAction: THREE.AnimationAction | null = null;
  const udinBones: Record<string, BonePoseEntry> = {};
  let udinIdleTime = 0;
  let disposed = false;

  const playClip = (name: string) => {
    const next = actions[name];
    if (!next || !mixer || currentAction === next) return;
    next.reset();
    next.setLoop(THREE.LoopRepeat, Infinity);
    next.timeScale = name === "Idle" ? 0.46 : 1.0;
    if (currentAction) {
      next.play();
      currentAction.crossFadeTo(next, 0.35, false);
    } else {
      next.play();
    }
    currentAction = next;
  };

  const syncFov = (state: StageSharedState, immediate = true) => {
    responsiveBaseFov =
      camera.aspect < 1.0
        ? Math.min(58, blenderBaseFov / Math.pow(camera.aspect, 0.08))
        : blenderBaseFov;
    if (immediate) {
      smoothFov =
        responsiveBaseFov -
        state.scrollProgress * cfg.scrollRange.fovDelta +
        state.introFovOffset;
      camera.fov = smoothFov;
      camera.updateProjectionMatrix();
    }
  };

  return {
    id: "workspace",
    scene,
    camera,

    async load(onProgress) {
      const atlasMap: Record<string, THREE.Texture> = {};
      let udinTex: THREE.Texture | null = null;

      await Promise.all([
        ...WORKSPACE_ATLAS_NAMES.map(async (name) => {
          const tex = await loaders.loadTextureAsync(
            `${STAGE_ASSET_PATHS.workspace.texturesDir}/${name}.webp`,
            THREE.NoColorSpace
          );
          atlasMap[name] = tex;
          onProgress?.(STAGE_LOADING_LABELS.workspaceAtlas);
        }),
        loaders
          .loadTextureAsync(
            STAGE_ASSET_PATHS.workspace.characterTexture,
            THREE.SRGBColorSpace
          )
          .then((tex) => {
            udinTex = tex;
            onProgress?.(STAGE_LOADING_LABELS.workspaceCharacterTex);
          }),
      ]);

      const [roomGltf, udinGltf] = await Promise.all([
        loaders.loadGltfAsync(STAGE_ASSET_PATHS.workspace.roomModel).then((g) => {
          onProgress?.(STAGE_LOADING_LABELS.workspaceRoomModel);
          return g;
        }),
        loaders
          .loadGltfAsync(STAGE_ASSET_PATHS.workspace.characterModel)
          .then((g) => {
            onProgress?.(STAGE_LOADING_LABELS.workspaceCharacterModel);
            return g;
          }),
      ]);

      if (disposed) return;

      roomGltf.scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          const mat = mesh.material as THREE.Material | undefined;
          for (const name of WORKSPACE_ATLAS_NAMES) {
            if (mesh.name.includes(name) || mat?.name?.includes(name)) {
              mesh.material = createBakedRoomMaterial(
                atlasMap[name],
                WORKSPACE_CROSS_FIX_SET.has(name),
                roomFogUniform
              );
              break;
            }
          }
        }
        if ((obj as THREE.Camera).isCamera) {
          camBase.x = obj.position.x;
          camBase.y = obj.position.y + cfg.defaultDropY;
          camBase.z = obj.position.z;
          const camObj = obj as THREE.PerspectiveCamera;
          if (camObj.fov) {
            blenderBaseFov = camObj.fov;
            syncFov(initialState, true);
          }
        }
      });
      scene.add(roomGltf.scene);

      const udinBakedMat = new THREE.MeshBasicMaterial({
        map: udinTex,
        toneMapped: false,
      });

      const udinRoot = udinGltf.scene;
      udinRoot.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.material = udinBakedMat;
          mesh.frustumCulled = false;
        }
        if ((obj as THREE.Bone).isBone && BONE_MAP_LOOKUP[obj.name]) {
          udinBones[BONE_MAP_LOOKUP[obj.name]] = {
            node: obj as THREE.Bone,
            base: obj.quaternion.clone(),
          };
        }
      });
      scene.add(udinRoot);

      mixer = new THREE.AnimationMixer(udinRoot);
      for (const rawClip of udinGltf.animations) {
        if (rawClip.name !== "Wave") {
          const smoothClip =
            rawClip.name === "Idle" ? prepareSmoothClip(rawClip) : rawClip;
          actions[rawClip.name] = mixer.clipAction(smoothClip);
        }
      }
      if (actions.Idle) playClip("Idle");
    },

    resize(aspect, state) {
      camera.aspect = aspect;
      syncFov(state, true);
    },

    update(dt, elapsedAtmo, state, pointer) {
      if (mixer) {
        restoreUdinBasePose(udinBones);
        mixer.update(dt);
        snapshotUdinBasePose(udinBones);
        if (!state.prefersReducedMotion) {
          udinIdleTime += dt;
          applyUdinOrganicIdle(
            udinBones,
            udinIdleTime,
            state.parallaxEnabled,
            pointer.smoothOffsetX,
            pointer.smoothOffsetY
          );
        }
      }

      if (!state.prefersReducedMotion) {
        if (state.cloudsEnabled) {
          skyClouds.cloudMat.uniforms.uTime.value = elapsedAtmo;
        }
        if (state.beamsEnabled) {
          godRays.beamMat.uniforms.uTime.value = elapsedAtmo;
        }
      }

      const rigLerp = 1 - Math.exp(-dt * 11.0);
      const p = state.scrollProgress;
      const targetRigX = camBase.x - p * cfg.scrollRange.x;
      const targetRigY = camBase.y - p * cfg.scrollRange.y;
      const targetRigZ = camBase.z - p * cfg.scrollRange.z + state.introOffsetZ;
      const targetFov =
        responsiveBaseFov - p * cfg.scrollRange.fovDelta + state.introFovOffset;
      const targetScrollPitch =
        THREE.MathUtils.degToRad(cfg.scrollRange.pitchDeg) * p;

      cameraRig.position.x += (targetRigX - cameraRig.position.x) * rigLerp;
      cameraRig.position.y += (targetRigY - cameraRig.position.y) * rigLerp;
      cameraRig.position.z += (targetRigZ - cameraRig.position.z) * rigLerp;
      smoothScrollPitch += (targetScrollPitch - smoothScrollPitch) * rigLerp;

      if (
        Math.abs(targetFov - smoothFov) > 0.001 ||
        Math.abs(camera.fov - smoothFov) > 0.001
      ) {
        smoothFov += (targetFov - smoothFov) * rigLerp;
        camera.fov = smoothFov;
        camera.updateProjectionMatrix();
      }

      camera.position.set(pointer.smoothOffsetX, pointer.smoothOffsetY, 0);
      camera.rotation.set(
        pointer.smoothRotX + smoothScrollPitch,
        pointer.smoothRotY,
        0,
        "YXZ"
      );
    },

    dispose() {
      disposed = true;
      mixer?.stopAllAction();
      disposeObject3D(scene);
    },
  };
}
