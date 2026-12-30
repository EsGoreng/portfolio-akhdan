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
} from "../atmosphere";
import { disposeObject3D, type ThreeLoaders } from "../loaders";
import {
  createOutdoorBakedMaterial,
  OUTDOOR_FOG_COLOR,
} from "../shaders";

export const OUTDOOR_ATLAS_NAMES = [
  "TexTerrainNear",
  "TexTerrainFar",
  "TexHouseWalls",
  "TexHouseRoof",
  "TexHouseTrim",
  "TexTreeBark",
] as const;

const OUTDOOR_CROSS_FIX = new Set<string>([
  "TexHouseWalls",
  "TexHouseRoof",
  "TexHouseTrim",
  "TexTreeBark",
]);

const SUN_TOWARD = new THREE.Vector3(-0.84, 0.42, 0.28).normalize();
const HX = 7.2;
const HD = 64.0;
const ROT = -0.65;

const PROF: readonly [number, number][] = [
  [-200, -6],
  [-40, -5],
  [0, -5],
  [22, -5.6],
  [35, -4.6],
  [48, -3.2],
  [60, -2.2],
  [68, -1.6],
  [78, -2.8],
  [100, -7],
  [160, -8],
  [300, -8],
];

function createRng(initialSeed = 7) {
  let seed = initialSeed;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const R = (a: number, b: number) => a + rnd() * (b - a);
  return { rnd, R };
}

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function noise2(x: number, y: number): number {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const f = x - i;
  const g = y - j;
  const u = f * f * (3 - 2 * f);
  const v = g * g * (3 - 2 * g);
  return THREE.MathUtils.lerp(
    THREE.MathUtils.lerp(hash2(i, j), hash2(i + 1, j), u),
    THREE.MathUtils.lerp(hash2(i, j + 1), hash2(i + 1, j + 1), u),
    v
  );
}

function profile(d: number): number {
  let i = 1;
  while (i < PROF.length - 3 && d > PROF[i + 1][0]) i++;
  const [a, b, c, e] = [PROF[i - 1], PROF[i], PROF[i + 1], PROF[i + 2]];
  const L = c[0] - b[0];
  const t = THREE.MathUtils.clamp((d - b[0]) / L, 0, 1);
  const m1 = ((c[1] - a[1]) / (c[0] - a[0])) * L;
  const m2 = ((e[1] - b[1]) / (e[0] - b[0])) * L;
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * b[1] +
    (t3 - 2 * t2 + t) * m1 +
    (-2 * t3 + 3 * t2) * c[1] +
    (t3 - t2) * m2
  );
}

function padDist(x: number, z: number): number {
  const dx = x - HX;
  const dz = z + HD;
  const c = Math.cos(ROT);
  const s = Math.sin(ROT);
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  return Math.hypot(
    Math.max(-4.3 - lx, 0, lx - 4.3),
    Math.max(-2.1 - lz, 0, lz - 4.4)
  );
}

function rawH(x: number, z: number): number {
  const d = -z;
  const s = THREE.MathUtils.smoothstep(d, 35, 65);
  const tilt = x < 0 ? Math.min(-x * 0.14, 3) : Math.min(x * 0.08, 2);
  const house = 0.75 * Math.exp(-((x - 6) ** 2 + (d - 63) ** 2) / 80);
  return (
    profile(d) +
    tilt * s +
    house +
    (noise2(x * 0.12, z * 0.12) - 0.5) * 0.5 +
    (noise2(x * 0.5, z * 0.5) - 0.5) * 0.1
  );
}

const PAD = rawH(HX, -HD);

function terrainHeight(x: number, z: number): number {
  return THREE.MathUtils.lerp(
    PAD,
    rawH(x, z),
    THREE.MathUtils.smoothstep(padDist(x, z), 1.8, 7.5)
  );
}

function buildPathMaskSampler(): (x: number, z: number) => [number, number, number] {
  function fromPixel(px: number, py: number): THREE.Vector3 {
    const sx = (px - 263) / 1161;
    const sy = -(py - 430) / 1161;
    let d = 12;
    while (d < 63 && sy * d > terrainHeight(sx * d, -d)) d += 0.2;
    return new THREE.Vector3(sx * d, 0, -d);
  }

  const rawPts: readonly [number, number][] = [
    [262, 770],
    [232, 730],
    [195, 692],
    [180, 660],
    [190, 635],
    [225, 610],
    [272, 588],
    [304, 568],
    [308, 548],
    [290, 528],
    [270, 510],
    [270, 498],
    [290, 486],
    [312, 477],
  ];
  const ctrl = rawPts.map(([px, py]) => fromPixel(px, py));
  const ex = HX - 2.4 * Math.cos(ROT) + 4.6 * Math.sin(ROT);
  const ez = -HD + 2.4 * Math.sin(ROT) + 4.6 * Math.cos(ROT);
  ctrl.push(new THREE.Vector3(ex, terrainHeight(ex, ez), ez));

  const pts = new THREE.CatmullRomCurve3(ctrl).getSpacedPoints(300);
  const MW = 512;
  const MH = 1024;
  const cv = document.createElement("canvas");
  cv.width = MW;
  cv.height = MH;
  const g = cv.getContext("2d");
  if (!g) {
    return () => [0, 0, 0];
  }

  g.fillStyle = "#000";
  g.fillRect(0, 0, MW, MH);
  g.globalCompositeOperation = "lighter";
  g.lineCap = "round";
  g.lineJoin = "round";

  const stroke = (color: string, width: number, off: number, blur: number) => {
    g.strokeStyle = color;
    g.lineWidth = width * 12.8;
    g.filter = `blur(${blur}px)`;
    g.beginPath();
    pts.forEach((p, i) => {
      const o = off * Math.min(1, (1 - i / 300) * 2);
      g.lineTo((p.x + o + 20) * 12.8, -p.z * 12.8);
    });
    g.stroke();
  };

  stroke("#f00", 0.8, 0, 1.5);
  stroke("#0f0", 0.34, 1.15, 2.5);
  stroke("#00f", 0.65, 1.75, 5.5);

  const md = g.getImageData(0, 0, MW, MH).data;
  return (x: number, z: number): [number, number, number] => {
    const i = Math.round((x + 20) * 12.8);
    const j = Math.round(-z * 12.8);
    if (i < 0 || j < 0 || i >= MW || j >= MH) return [0, 0, 0];
    const k = (j * MW + i) * 4;
    return [md[k] / 255, md[k + 1] / 255, md[k + 2] / 255];
  };
}

function createOutdoorSkyDome(
  timeUniform: { value: number },
  cloudsEnabled: boolean
) {
  const skyMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: timeUniform,
      uCloudsStrength: { value: cloudsEnabled ? 1.0 : 0.0 },
      uHorizon: { value: new THREE.Vector3(0.835, 0.835, 0.812) },
      uMidSky: { value: new THREE.Vector3(0.715, 0.785, 0.865) },
      uZenith: { value: new THREE.Vector3(0.555, 0.675, 0.81) },
      uCloudCol: { value: new THREE.Vector3(0.865, 0.875, 0.88) },
      uSunDir: { value: SUN_TOWARD },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      precision highp float;
      varying vec3 vDir;
      uniform float uTime;
      uniform float uCloudsStrength;
      uniform vec3 uHorizon;
      uniform vec3 uMidSky;
      uniform vec3 uZenith;
      uniform vec3 uCloudCol;
      uniform vec3 uSunDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        mat2 rot = mat2(0.86, 0.51, -0.51, 0.86);
        for (int i = 0; i < 5; i++) {
          v += a * noise(p);
          p = rot * p * 2.05 + vec2(13.4, 7.2);
          a *= 0.52;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vDir);
        float h = clamp((dir.y + 0.02) / 0.44, 0.0, 1.0);
        vec3 sky = mix(uHorizon, uMidSky, smoothstep(0.0, 0.34, h));
        sky = mix(sky, uZenith, smoothstep(0.28, 1.0, h));

        float sunAmt = max(dot(dir, uSunDir), 0.0);
        sky += vec3(0.035, 0.028, 0.012) * pow(sunAmt, 4.0);

        if (uCloudsStrength > 0.01 && dir.y > 0.015) {
          float ySafe = max(dir.y, 0.045);
          vec2 uv = vec2(dir.x / ySafe, -dir.z / ySafe);
          uv = uv * vec2(0.26, 0.44) + vec2(1.7 + uTime * 0.0085, -0.8 + uTime * 0.0025);
          float n1 = fbm(uv * 1.55);
          float n2 = fbm(uv * 2.9 - vec2(uTime * 0.004, 0.0));
          float cMask = smoothstep(0.46, 0.78, n1 * 0.74 + n2 * 0.26);
          float hFade = smoothstep(0.02, 0.14, dir.y) * 0.62 * uCloudsStrength;
          sky = mix(sky, uCloudCol, cMask * hFade);
        }

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  });

  const dome = new THREE.Mesh(new THREE.SphereGeometry(620, 36, 24), skyMat);
  return { dome, skyMat };
}

function createOutdoorSunGlow(
  timeUniform: { value: number },
  beamsEnabled: boolean
) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: timeUniform,
      uColor: { value: new THREE.Color(0xfff0cb) },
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
      varying vec2 vUv;
      uniform float uTime;
      uniform vec3 uColor;
      void main() {
        float sx = sin(vUv.x * 3.14159265);
        float sy = smoothstep(0.0, 0.45, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
        float streaks = 0.65 + 0.35 * sin(vUv.x * 16.0 + vUv.y * 2.5 - uTime * 0.18);
        float alpha = pow(sx, 2.2) * sy * streaks * 0.055;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(54, 34), mat);
  mesh.position.set(-14, 13, -54);
  mesh.rotation.set(0, 0.18, -0.58);
  mesh.visible = beamsEnabled;
  return mesh;
}

interface HeadSpec {
  size: number;
  tall: number;
  color: readonly [number, number, number];
}

function createSyncedGrassGroup(
  bakedTerrainTex: THREE.Texture,
  timeUniform: { value: number }
): THREE.Group {
  const { rnd, R } = createRng(7);
  const sampleMask = buildPathMaskSampler();
  const grassGroup = new THREE.Group();

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: timeUniform,
      uTerrainBaked: { value: bakedTerrainTex },
      uFogColor: { value: OUTDOOR_FOG_COLOR },
    },
    vertexShader: `
      attribute float aHeight;
      attribute float aHeadMask;
      attribute vec3 aLocalTint;
      uniform float uTime;

      varying vec3 vWorldPos;
      varying float vViewDist;
      varying float vHeight;
      varying float vHeadMask;
      varying vec3 vTint;
      varying float vWave;

      void main() {
        vHeight = aHeight;
        vHeadMask = aHeadMask;
        #ifdef USE_INSTANCING_COLOR
          vTint = instanceColor * aLocalTint;
        #else
          vTint = aLocalTint;
        #endif

        vec3 pos = position;
        vec4 instOrigin = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float wave = sin(uTime * 1.45 + instOrigin.x * 0.16 + instOrigin.z * 0.13)
                   + 0.45 * sin(uTime * 2.35 + instOrigin.x * 0.38 - instOrigin.z * 0.22);
        vWave = wave * 0.5 + 0.5;
        float bend = aHeight * aHeight;
        pos.x += wave * 0.085 * bend;
        pos.z += wave * 0.032 * bend;

        vec4 wp = modelMatrix * instanceMatrix * vec4(pos, 1.0);
        vWorldPos = wp.xyz;
        vec4 mv = viewMatrix * wp;
        vViewDist = length(mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform sampler2D uTerrainBaked;
      uniform vec3 uFogColor;

      varying vec3 vWorldPos;
      varying float vViewDist;
      varying float vHeight;
      varying float vHeadMask;
      varying vec3 vTint;
      varying float vWave;

      void main() {
        vec2 uvT = vec2(
          clamp((vWorldPos.x + 34.0) / 68.0, 0.002, 0.998),
          clamp((4.0 - vWorldPos.z) / 96.0, 0.002, 0.998)
        );
        vec3 baked = texture2D(uTerrainBaked, uvT).rgb;
        float bakedLuma = dot(baked, vec3(0.299, 0.587, 0.114));

        vec3 col;
        if (vHeadMask > 0.5) {
          float lightScale = clamp(bakedLuma * 1.95, 0.35, 1.02);
          col = vTint * lightScale;
        } else {
          vec3 rootToTip = mix(vec3(0.95, 0.96, 0.94), vec3(1.10, 1.09, 0.92), smoothstep(0.0, 1.0, vHeight));
          float sheen = 1.0 + (vWave - 0.5) * 0.05 * vHeight;
          col = baked * vTint * rootToTip * sheen;
        }

        float mist = clamp((vViewDist - 85.0) / 210.0, 0.0, 1.0);
        col = mix(col, uFogColor, mist * mist * 0.24);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.DoubleSide,
  });

  const makeSoftRibbonGeo = (
    blades: number,
    spread: number,
    width: number,
    bend: number,
    headSpec?: HeadSpec,
    stemMul?: readonly [number, number, number]
  ) => {
    const pos: number[] = [];
    const height: number[] = [];
    const headMask: number[] = [];
    const tint: number[] = [];

    const pushTri = (
      pts: readonly [
        readonly [number, number, number],
        readonly [number, number, number],
        readonly [number, number, number],
      ],
      hs: readonly [number, number, number],
      hm: number,
      cols: readonly [
        readonly [number, number, number],
        readonly [number, number, number],
        readonly [number, number, number],
      ]
    ) => {
      for (let i = 0; i < 3; i++) {
        pos.push(pts[i][0], pts[i][1], pts[i][2]);
        height.push(hs[i]);
        headMask.push(hm);
        tint.push(cols[i][0], cols[i][1], cols[i][2]);
      }
    };

    const sc: readonly [number, number, number] = stemMul ?? [1.0, 1.0, 1.0];
    for (let b = 0; b < blades; b++) {
      const a = R(-0.65, 0.65);
      const ox = R(-spread, spread);
      const oz = R(-spread, spread);
      const h = R(0.68, 1.0);
      const cx = -Math.sin(a) * width;
      const cz = Math.cos(a) * width;
      const lx = Math.cos(a) * bend * R(0.55, 1.0);
      const lz = Math.sin(a) * bend * R(0.55, 1.0);

      const A: [number, number, number] = [ox - cx, 0, oz - cz];
      const B: [number, number, number] = [ox + cx, 0, oz + cz];
      const M: [number, number, number] = [
        ox + lx * 0.42 - cx * 0.68,
        h * 0.58,
        oz + lz * 0.42 - cz * 0.68,
      ];
      const N_: [number, number, number] = [
        ox + lx * 0.42 + cx * 0.68,
        h * 0.58,
        oz + lz * 0.42 + cz * 0.68,
      ];
      const T: [number, number, number] = [
        ox + lx,
        h * (1 - bend * 0.28),
        oz + lz,
      ];

      pushTri([A, B, N_], [0, 0, 0.58], 0, [sc, sc, sc]);
      pushTri([A, N_, M], [0, 0.58, 0.58], 0, [sc, sc, sc]);
      pushTri([M, N_, T], [0.58, 0.58, 1.0], 0, [sc, sc, sc]);

      if (headSpec) {
        const { size: k, tall, color: hc } = headSpec;
        const [hx, hy, hz] = T;
        pushTri(
          [
            [hx - k, hy, hz],
            [hx, hy + k * tall, hz],
            [hx + k, hy, hz],
          ],
          [1, 1, 1],
          1,
          [hc, hc, hc]
        );
        pushTri(
          [
            [hx, hy, hz - k],
            [hx + k, hy + k * 0.55, hz],
            [hx, hy, hz + k],
          ],
          [1, 1, 1],
          1,
          [hc, hc, hc]
        );
        pushTri(
          [
            [hx, hy, hz - k],
            [hx + k, hy + k * 0.55, hz],
            [hx - k, hy, hz],
          ],
          [1, 1, 1],
          1,
          [hc, hc, hc]
        );
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("aHeight", new THREE.Float32BufferAttribute(height, 1));
    geo.setAttribute("aHeadMask", new THREE.Float32BufferAttribute(headMask, 1));
    geo.setAttribute("aLocalTint", new THREE.Float32BufferAttribute(tint, 3));
    return geo;
  };

  const isMobile = typeof window !== "undefined" && window.innerWidth < 720;
  const nTotal = isMobile ? 22000 : 38000;

  const makeBucket = (geo: THREE.BufferGeometry, max: number) => {
    const mesh = new THREE.InstancedMesh(geo, mat, max);
    mesh.frustumCulled = false;
    grassGroup.add(mesh);
    return { mesh, n: 0, max };
  };

  const buckets = {
    soft: makeBucket(makeSoftRibbonGeo(4, 0.22, 0.056, 0.42), nTotal),
    lush: makeBucket(
      makeSoftRibbonGeo(5, 0.2, 0.05, 0.62),
      Math.round(nTotal * 0.38)
    ),
    wheat: makeBucket(
      makeSoftRibbonGeo(4, 0.16, 0.028, 0.38, {
        size: 0.042,
        tall: 3.8,
        color: [0.94, 0.78, 0.42],
      }),
      Math.round(nTotal * 0.14)
    ),
    flower: makeBucket(
      makeSoftRibbonGeo(
        3,
        0.2,
        0.022,
        0.24,
        { size: 0.082, tall: 0.85, color: [1.0, 1.0, 0.96] },
        [0.95, 1.02, 0.92]
      ),
      Math.round(nTotal * 0.09)
    ),
  };

  const dummy = new THREE.Object3D();
  const tmpCol = new THREE.Color();
  const cNeutral = new THREE.Color(1.0, 1.0, 1.0);
  const cWarmDry = new THREE.Color(1.1, 1.01, 0.78);
  const cYellowF = new THREE.Color().setRGB(
    0.88,
    0.75,
    0.24,
    THREE.LinearSRGBColorSpace
  );
  const cWhiteF = new THREE.Color().setRGB(
    0.92,
    0.91,
    0.86,
    THREE.LinearSRGBColorSpace
  );

  const plant = (
    bucket: { mesh: THREE.InstancedMesh; n: number; max: number },
    x: number,
    z: number,
    size: number,
    color: THREE.Color
  ) => {
    if (bucket.n >= bucket.max) return;
    const windYaw =
      0.35 + 0.55 * Math.sin(x * 0.085 + z * 0.075) + R(-0.22, 0.22);
    dummy.position.set(x, terrainHeight(x, z) - 0.035, z);
    dummy.rotation.set(0, windYaw, 0);
    dummy.scale.setScalar(size);
    dummy.updateMatrix();
    bucket.mesh.setMatrixAt(bucket.n, dummy.matrix);
    bucket.mesh.setColorAt(bucket.n, color);
    bucket.n++;
  };

  for (let i = 0; i < nTotal * 1.15; i++) {
    const d = 15.0 + 68.0 * Math.pow(rnd(), 1.38);
    const x = R(-0.76, 0.76) * d;
    const z = -d;
    const m = sampleMask(x, z);
    const pd = padDist(x, z);
    if (m[0] > 0.09 || (m[1] > 0.32 && rnd() < 0.78) || pd < 0.08) continue;

    const clump = noise2(x * 0.2 + 3, z * 0.2);
    const flower = noise2(x * 0.28 + 40, z * 0.28 + 7);
    const edge = m[0] > 0.015 || m[1] > 0.06;

    tmpCol.copy(cNeutral).multiplyScalar(R(0.95, 1.08));
    if (noise2(x * 0.55, z * 0.55 + 20) > 0.73 && rnd() < 0.45) {
      tmpCol.lerp(cWarmDry, R(0.35, 0.72));
    }

    const tallSpot =
      m[2] > 0.25 ||
      (pd > 0.2 && pd < 1.1) ||
      Math.hypot(x + 4, z + 60) < 1.8 ||
      clump > 0.76;
    if (!edge && flower > 0.72 && rnd() < 0.16) {
      plant(
        buckets.flower,
        x,
        z,
        R(0.38, 0.58),
        noise2(x * 0.1, z * 0.1) > 0.5 ? cYellowF : cWhiteF
      );
    } else if (!edge && tallSpot && rnd() < 0.32) {
      plant(buckets.wheat, x, z, R(0.55, 0.85), tmpCol);
    } else if (!edge && clump > 0.54 && rnd() < 0.55) {
      plant(buckets.lush, x, z, R(0.42, 0.68), tmpCol);
    } else {
      plant(buckets.soft, x, z, R(0.3, 0.52) * (edge ? 0.72 : 1.0), tmpCol);
    }
  }

  Object.values(buckets).forEach((b) => {
    b.mesh.count = b.n;
    b.mesh.instanceMatrix.needsUpdate = true;
    if (b.mesh.instanceColor) b.mesh.instanceColor.needsUpdate = true;
  });

  return grassGroup;
}

function createAnimatedFoliageGroup(
  leafTex: THREE.Texture,
  timeUniform: { value: number }
): THREE.Group {
  const { R } = createRng(7);
  const foliageGroup = new THREE.Group();

  const tx = -4.0;
  const tz = -60.0;
  const base = new THREE.Vector3(tx, terrainHeight(tx, tz) - 0.2, tz);
  const center = base.clone().add(new THREE.Vector3(0, 6.3, 0));

  const clumps: THREE.Vector3[] = [];
  for (let i = 0; i < 70; i++) {
    const u = R(-1, 1);
    const a = R(0, Math.PI * 2);
    const s = Math.sqrt(Math.max(0, 1 - u * u));
    const r = i < 50 ? R(0.72, 0.9) : R(0.2, 0.6);
    clumps.push(
      center
        .clone()
        .add(
          new THREE.Vector3(
            Math.cos(a) * s * 4.7 * r,
            u * 3.6 * r + 0.2,
            Math.sin(a) * s * 4.2 * r
          )
        )
    );
  }
  for (let i = 0; i < 5; i++) R(-1, 1);

  const makeFoliageMaterial = (
    canopyCenter: THREE.Vector3,
    canopyRadius: number
  ) =>
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: timeUniform,
        uLeafTex: { value: leafTex },
        uSunDir: { value: SUN_TOWARD },
        uCenter: { value: canopyCenter },
        uRadius: { value: canopyRadius },
        uFogColor: { value: OUTDOOR_FOG_COLOR },
      },
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying float vViewDist;
        varying vec3 vInstCol;

        void main() {
          vUv = uv;
          #ifdef USE_INSTANCING_COLOR
            vInstCol = instanceColor;
          #else
            vInstCol = vec3(1.0);
          #endif

          vec4 instOrigin = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          vec3 pos = position;
          float sway = sin(uTime * 1.55 + instOrigin.x * 0.65 + instOrigin.y * 0.45 + instOrigin.z * 0.5) * 0.055;
          pos.x += sway;
          pos.y += cos(uTime * 1.2 + instOrigin.x * 0.5) * 0.025;

          vec4 wp = modelMatrix * instanceMatrix * vec4(pos, 1.0);
          vWorldPos = wp.xyz;
          vec4 mv = viewMatrix * wp;
          vViewDist = length(mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        precision highp float;
        uniform sampler2D uLeafTex;
        uniform vec3 uSunDir;
        uniform vec3 uCenter;
        uniform float uRadius;
        uniform vec3 uFogColor;

        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying float vViewDist;
        varying vec3 vInstCol;

        void main() {
          vec4 tex = texture2D(uLeafTex, vUv);
          if (tex.a < 0.42) discard;

          vec3 rel = (vWorldPos - uCenter) / max(uRadius, 0.5);
          vec3 canopyN = normalize(rel + vec3(0.0, 0.25, 0.0));
          float ndotl = dot(canopyN, uSunDir) * 0.5 + 0.5;
          float heightAO = smoothstep(-0.85, 0.80, rel.y);
          float radialAO = smoothstep(0.28, 0.96, length(rel));
          float leafBreak = fract(sin(dot(floor(vWorldPos * 2.2), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
          float lit = clamp(ndotl * 0.68 + heightAO * 0.24 + (leafBreak - 0.5) * 0.22, 0.0, 1.0);
          float ao = mix(0.28, 1.0, radialAO * 0.58 + heightAO * 0.42);

          vec3 shadowTint = vec3(0.055, 0.135, 0.018);
          vec3 midTint = vec3(0.185, 0.355, 0.055);
          vec3 sunTint = vec3(0.455, 0.605, 0.145);
          vec3 col = mix(shadowTint, midTint, smoothstep(0.16, 0.58, lit));
          col = mix(col, sunTint, smoothstep(0.55, 0.95, lit));
          col *= vInstCol * (0.82 + tex.r * 0.24) * ao;

          float mist = clamp((vViewDist - 85.0) / 210.0, 0.0, 1.0);
          col = mix(col, uFogColor, mist * mist * 0.24);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
      side: THREE.DoubleSide,
    });

  const dummy = new THREE.Object3D();
  const cVar = new THREE.Color();
  const cardGeo = new THREE.PlaneGeometry(1, 1);

  const spawnCards = (
    list: readonly THREE.Vector3[],
    per: number,
    rad: number,
    size: number,
    canopyCenter: THREE.Vector3,
    canopyRadius: number
  ) => {
    const mat = makeFoliageMaterial(canopyCenter, canopyRadius);
    const mesh = new THREE.InstancedMesh(cardGeo, mat, list.length * per);
    let k = 0;
    for (const c of list) {
      for (let i = 0; i < per; i++) {
        const off = new THREE.Vector3(R(-1, 1), R(-1, 1), R(-1, 1))
          .normalize()
          .multiplyScalar(rad * R(0.45, 1.1));
        dummy.position.copy(c).add(off);
        const dir = off
          .clone()
          .normalize()
          .add(new THREE.Vector3(R(-0.6, 0.6), R(0.0, 0.9), R(-0.6, 0.6)));
        dummy.lookAt(dummy.position.clone().add(dir));
        dummy.rotateZ(R(0, Math.PI * 2));
        dummy.scale.setScalar(size * R(0.75, 1.3));
        dummy.updateMatrix();
        mesh.setMatrixAt(k, dummy.matrix);
        const v = R(0.84, 1.16);
        cVar.setRGB(v, v * R(0.96, 1.04), v * 0.94);
        mesh.setColorAt(k++, cVar);
      }
    }
    mesh.frustumCulled = false;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    foliageGroup.add(mesh);
  };

  spawnCards(clumps, 58, 1.25, 0.88, center, 4.6);

  const bushCenters = [
    new THREE.Vector3(12.3, terrainHeight(12.3, -63.0) + 0.25, -63.0),
    new THREE.Vector3(12.8, terrainHeight(12.8, -63.7) + 0.25, -63.7),
    new THREE.Vector3(0.9, terrainHeight(0.9, -65.5) + 0.25, -65.5),
  ];
  for (const bc of bushCenters) {
    spawnCards(
      [bc],
      42,
      0.55,
      0.48,
      bc.clone().add(new THREE.Vector3(0, 0.15, 0)),
      0.72
    );
  }

  return foliageGroup;
}

/**
 * Create the outdoor hillside showcase 3D scene controller
 * (Cycles AgX baked house/terrain/bark, synced Opsi 1 grass, animated canopy, sky & clouds).
 */
export function createOutdoorScene(
  loaders: ThreeLoaders,
  initialState: StageSharedState
): StageSceneController {
  const cfg = STAGE_CAMERA_CONFIG.outdoor;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(cfg.backgroundColor);

  const camBase = new THREE.Vector3(cfg.base.x, cfg.base.y, cfg.base.z);
  const camTarget = new THREE.Vector3(
    cfg.target.x,
    cfg.target.y,
    cfg.target.z
  );
  let baseFov: number = cfg.initialFov;
  let mobileOffsetX = 0;
  let mobileZoomOutZ = 0;
  let smoothPitch = 0;

  const cameraRig = new THREE.Group();
  cameraRig.position.copy(camBase);
  const lookMat = new THREE.Matrix4().lookAt(
    camBase,
    camTarget,
    new THREE.Vector3(0, 1, 0)
  );
  cameraRig.quaternion.setFromRotationMatrix(lookMat);
  scene.add(cameraRig);

  const camera = new THREE.PerspectiveCamera(
    cfg.initialFov,
    16 / 9,
    cfg.near,
    cfg.far
  );
  cameraRig.add(camera);

  const timeUniform = { value: 0 };
  const sky = createOutdoorSkyDome(timeUniform, initialState.cloudsEnabled);
  scene.add(sky.dome);

  const sunGlow = createOutdoorSunGlow(timeUniform, initialState.beamsEnabled);
  scene.add(sunGlow);

  let disposed = false;

  const syncFov = () => {
    const aspect = camera.aspect || 16 / 9;
    camera.fov = computeResponsiveFov(
      aspect,
      baseFov,
      cfg.mobileZoomOut.fovExponent,
      cfg.mobileZoomOut.fovMax
    );
    const portraitFactor = computePortraitZoomFactor(aspect);
    mobileOffsetX = cfg.mobileZoomOut.xOffset * portraitFactor;
    mobileZoomOutZ = cfg.mobileZoomOut.zOffset * portraitFactor;
    camera.updateProjectionMatrix();
  };

  return {
    id: "outdoor",
    scene,
    camera,

    async load(onProgress) {
      const atlasMap: Record<string, THREE.Texture> = {};
      const [gltf, leafTex] = await Promise.all([
        loaders.loadGltfAsync(STAGE_ASSET_PATHS.outdoor.model).then((g) => {
          onProgress?.(STAGE_LOADING_LABELS.outdoorModel);
          return g;
        }),
        loaders
          .loadTextureAsync(
            STAGE_ASSET_PATHS.outdoor.leafTexture,
            THREE.SRGBColorSpace
          )
          .then((tex) => {
            onProgress?.(STAGE_LOADING_LABELS.outdoorLeaf);
            return tex;
          }),
        ...OUTDOOR_ATLAS_NAMES.map(async (name) => {
          atlasMap[name] = await loaders.loadTextureAsync(
            `${STAGE_ASSET_PATHS.outdoor.texturesDir}/${name}.webp`,
            THREE.NoColorSpace
          );
          onProgress?.(STAGE_LOADING_LABELS.outdoorAtlas);
        }),
      ]);
      if (disposed) return;

      const bakedMatCache: Record<string, THREE.ShaderMaterial> = {};
      const getBakedMat = (name: string) => {
        if (!bakedMatCache[name]) {
          bakedMatCache[name] = createOutdoorBakedMaterial(
            atlasMap[name],
            OUTDOOR_CROSS_FIX.has(name)
          );
        }
        return bakedMatCache[name];
      };

      gltf.scene.traverse((obj) => {
        if ((obj as THREE.Camera).isCamera) {
          camBase.copy(obj.position);
          cameraRig.position.copy(obj.position);
          cameraRig.quaternion.copy(obj.quaternion);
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
        for (const name of OUTDOOR_ATLAS_NAMES) {
          if (mesh.name.includes(name) || matName.includes(name)) {
            mesh.material = getBakedMat(name);
            break;
          }
        }
      });

      scene.add(gltf.scene);
      scene.add(createSyncedGrassGroup(atlasMap.TexTerrainNear, timeUniform));
      scene.add(createAnimatedFoliageGroup(leafTex, timeUniform));
    },

    resize(aspect) {
      camera.aspect = aspect;
      syncFov();
    },

    update(dt, elapsedAtmo, state, pointer) {
      if (!state.prefersReducedMotion) {
        timeUniform.value = elapsedAtmo;
      }
      sky.skyMat.uniforms.uCloudsStrength.value = state.cloudsEnabled
        ? 1.0
        : 0.0;
      sunGlow.visible = state.beamsEnabled;

      const rigLerp = 1 - Math.exp(-dt * 11.0);
      const centered = state.outdoorScrollProgress - 0.5;
      const targetX = camBase.x + centered * cfg.scrollRange.x;
      const targetY = camBase.y - centered * cfg.scrollRange.y;
      const targetZ = camBase.z - centered * cfg.scrollRange.z;
      const targetPitch =
        THREE.MathUtils.degToRad(cfg.scrollRange.pitchDeg) * centered;

      cameraRig.position.x += (targetX - cameraRig.position.x) * rigLerp;
      cameraRig.position.y += (targetY - cameraRig.position.y) * rigLerp;
      cameraRig.position.z += (targetZ - cameraRig.position.z) * rigLerp;
      smoothPitch += (targetPitch - smoothPitch) * rigLerp;

      sky.dome.position.copy(cameraRig.position);

      camera.position.set(
        pointer.smoothOffsetX * 1.4 + mobileOffsetX,
        pointer.smoothOffsetY * 1.3,
        mobileZoomOutZ
      );
      camera.rotation.set(
        pointer.smoothRotX + smoothPitch,
        pointer.smoothRotY * 1.1,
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
