import * as THREE from "three";

function getTextureSize(texture: THREE.Texture): { width: number; height: number } {
  const img = texture.image as { width?: number; height?: number } | undefined;
  return {
    width: img?.width ?? 2048,
    height: img?.height ?? 2048,
  };
}

interface BakedFogConfig {
  fogColor: number;
  distOffset: number;
  distDecay: number;
  winGlowX: readonly [number, number];
  winGlowZ: readonly [number, number];
  distWeight: number;
  winWeight: number;
  maxHaze: number;
}

const WORKSPACE_FOG_CONFIG: BakedFogConfig = {
  fogColor: 0xf6efe3,
  distOffset: 4.0,
  distDecay: 0.0145,
  winGlowX: [9.5, -5.0],
  winGlowZ: [13.0, 0.0],
  distWeight: 0.68,
  winWeight: 0.085,
  maxHaze: 0.32,
};

const LIBRARY_FOG_CONFIG: BakedFogConfig = {
  fogColor: 0xe2d6c2,
  distOffset: 6.0,
  distDecay: 0.0085,
  winGlowX: [4.5, -9.36],
  winGlowZ: [8.5, 0.5],
  distWeight: 0.42,
  winWeight: 0.065,
  maxHaze: 0.22,
};

const BAKED_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vViewDist;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vec4 mv = viewMatrix * wp;
    vViewDist = length(mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const BAKED_FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vViewDist;
  uniform sampler2D uTexture;
  uniform vec2 uTexRes;
  uniform vec3 uFogColor;
  uniform float uFogStrength;
  uniform vec4 uFogParams; // x: distOffset, y: distDecay, z: distWeight, w: winWeight
  uniform vec4 uWinGlowRange; // x: x0, y: x1, z: z0, w: z1
  uniform float uMaxHaze;

  vec4 sampleBaked(vec2 uv) {
    #ifdef USE_TEXEL_MAX_CROSS
      vec2 texel = 0.65 / uTexRes;
      vec4 c0 = texture2D(uTexture, uv);
      vec4 c1 = texture2D(uTexture, uv + vec2(texel.x, 0.0));
      vec4 c2 = texture2D(uTexture, uv - vec2(texel.x, 0.0));
      vec4 c3 = texture2D(uTexture, uv + vec2(0.0, texel.y));
      vec4 c4 = texture2D(uTexture, uv - vec2(0.0, texel.y));
      vec4 m = max(c0, max(max(c1, c2), max(c3, c4)));
      return mix(c0, m, 0.22);
    #else
      return texture2D(uTexture, uv);
    #endif
  }

  void main() {
    vec3 col = sampleBaked(vUv).rgb;
    float distFactor = 1.0 - exp(-max(0.0, vViewDist - uFogParams.x) * uFogParams.y);
    float winGlow = smoothstep(uWinGlowRange.x, uWinGlowRange.y, vWorldPos.x)
                  * smoothstep(uWinGlowRange.z, uWinGlowRange.w, vWorldPos.z);
    float haze = clamp((distFactor * uFogParams.z + winGlow * uFogParams.w) * uFogStrength, 0.0, uMaxHaze);
    col = mix(col, uFogColor, haze);
    #ifdef USE_MONOCHROME
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      luma = clamp((luma - 0.5) * 1.06 + 0.5, 0.0, 1.0);
      col = vec3(luma);
    #endif
    gl_FragColor = vec4(col, 1.0);
  }
`;

function createBakedMaterial(
  texture: THREE.Texture,
  useCrossFix: boolean,
  fogStrengthUniform: { value: number },
  fog: BakedFogConfig,
  monochrome = false
): THREE.ShaderMaterial {
  const { width: w, height: h } = getTextureSize(texture);
  const defines: Record<string, string> = {};
  if (useCrossFix) defines.USE_TEXEL_MAX_CROSS = "";
  if (monochrome) defines.USE_MONOCHROME = "";

  return new THREE.ShaderMaterial({
    uniforms: {
      uTexture: { value: texture },
      uTexRes: { value: new THREE.Vector2(w, h) },
      uFogColor: { value: new THREE.Color(fog.fogColor) },
      uFogStrength: fogStrengthUniform,
      uFogParams: {
        value: new THREE.Vector4(
          fog.distOffset,
          fog.distDecay,
          fog.distWeight,
          fog.winWeight
        ),
      },
      uWinGlowRange: {
        value: new THREE.Vector4(
          fog.winGlowX[0],
          fog.winGlowX[1],
          fog.winGlowZ[0],
          fog.winGlowZ[1]
        ),
      },
      uMaxHaze: { value: fog.maxHaze },
    },
    defines,
    vertexShader: BAKED_VERTEX_SHADER,
    fragmentShader: BAKED_FRAGMENT_SHADER,
    side: THREE.DoubleSide,
  });
}

export function createBakedRoomMaterial(
  texture: THREE.Texture,
  useCrossFix: boolean,
  fogStrengthUniform: { value: number }
): THREE.ShaderMaterial {
  return createBakedMaterial(
    texture,
    useCrossFix,
    fogStrengthUniform,
    WORKSPACE_FOG_CONFIG
  );
}

export function createLibraryBakedMaterial(
  texture: THREE.Texture,
  useCrossFix: boolean,
  fogStrengthUniform: { value: number },
  monochrome = false
): THREE.ShaderMaterial {
  return createBakedMaterial(
    texture,
    useCrossFix,
    fogStrengthUniform,
    LIBRARY_FOG_CONFIG,
    monochrome
  );
}

export const OUTDOOR_FOG_COLOR = new THREE.Vector3(0.845, 0.842, 0.805);

export function createOutdoorBakedMaterial(
  texture: THREE.Texture,
  useCrossFix: boolean
): THREE.ShaderMaterial {
  const { width: w, height: h } = getTextureSize(texture);
  return new THREE.ShaderMaterial({
    uniforms: {
      uTexture: { value: texture },
      uTexRes: { value: new THREE.Vector2(w, h) },
      uFogColor: { value: OUTDOOR_FOG_COLOR },
    },
    defines: useCrossFix ? { USE_TEXEL_MAX_CROSS: "" } : {},
    vertexShader: `
      varying vec2 vUv;
      varying float vViewDist;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vec4 mv = viewMatrix * wp;
        vViewDist = length(mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      precision highp float;
      varying vec2 vUv;
      varying float vViewDist;
      uniform sampler2D uTexture;
      uniform vec2 uTexRes;
      uniform vec3 uFogColor;

      vec4 sampleBaked(vec2 uv) {
        #ifdef USE_TEXEL_MAX_CROSS
          vec2 texel = 0.65 / uTexRes;
          vec4 c0 = texture2D(uTexture, uv);
          vec4 c1 = texture2D(uTexture, uv + vec2(texel.x, 0.0));
          vec4 c2 = texture2D(uTexture, uv - vec2(texel.x, 0.0));
          vec4 c3 = texture2D(uTexture, uv + vec2(0.0, texel.y));
          vec4 c4 = texture2D(uTexture, uv - vec2(0.0, texel.y));
          vec4 m = max(c0, max(max(c1, c2), max(c3, c4)));
          return mix(c0, m, 0.22);
        #else
          return texture2D(uTexture, uv);
        #endif
      }

      void main() {
        vec3 col = sampleBaked(vUv).rgb;
        float mist = clamp((vViewDist - 85.0) / 210.0, 0.0, 1.0);
        col = mix(col, uFogColor, mist * mist * 0.24);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.DoubleSide,
  });
}

export function createLibraryAcrylicMaterial(
  monochrome = false
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uBodyTint: { value: new THREE.Color(monochrome ? 0x666666 : 0x6C665C) },
      uEdgeTint: { value: new THREE.Color(monochrome ? 0xcacaca : 0xCFC9BE) },
    },
    vertexShader: `
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      precision mediump float;
      uniform vec3 uBodyTint;
      uniform vec3 uEdgeTint;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      void main() {
        float ndotv = abs(dot(normalize(vNormalW), normalize(vViewDir)));
        float fresnel = pow(1.0 - ndotv, 2.8);
        vec3 col = mix(uBodyTint, uEdgeTint, fresnel * 0.55);
        float alpha = clamp(0.14 + fresnel * 0.18, 0.12, 0.34);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
  });
}
