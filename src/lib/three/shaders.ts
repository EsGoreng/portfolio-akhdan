import * as THREE from "three";

function getTextureSize(texture: THREE.Texture): { width: number; height: number } {
  const img = texture.image as { width?: number; height?: number } | undefined;
  return {
    width: img?.width ?? 2048,
    height: img?.height ?? 2048,
  };
}

export function createBakedRoomMaterial(
  texture: THREE.Texture,
  useCrossFix: boolean,
  fogStrengthUniform: { value: number }
): THREE.ShaderMaterial {
  const { width: w, height: h } = getTextureSize(texture);
  return new THREE.ShaderMaterial({
    uniforms: {
      uTexture: { value: texture },
      uTexRes: { value: new THREE.Vector2(w, h) },
      uFogColor: { value: new THREE.Color(0xF6EFE3) },
      uFogStrength: fogStrengthUniform,
    },
    defines: useCrossFix ? { USE_TEXEL_MAX_CROSS: "" } : {},
    vertexShader: `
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
    `,
    fragmentShader: `
      precision highp float;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying float vViewDist;
      uniform sampler2D uTexture;
      uniform vec2 uTexRes;
      uniform vec3 uFogColor;
      uniform float uFogStrength;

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
        float distFactor = 1.0 - exp(-max(0.0, vViewDist - 4.0) * 0.0145);
        float winGlow = smoothstep(13.0, 0.0, vWorldPos.z) * smoothstep(9.5, -5.0, vWorldPos.x);
        float haze = clamp((distFactor * 0.68 + winGlow * 0.085) * uFogStrength, 0.0, 0.32);
        col = mix(col, uFogColor, haze);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.DoubleSide,
  });
}

export function createLibraryBakedMaterial(
  texture: THREE.Texture,
  useCrossFix: boolean,
  fogStrengthUniform: { value: number }
): THREE.ShaderMaterial {
  const { width: w, height: h } = getTextureSize(texture);
  return new THREE.ShaderMaterial({
    uniforms: {
      uTexture: { value: texture },
      uTexRes: { value: new THREE.Vector2(w, h) },
      uFogColor: { value: new THREE.Color(0xE2D6C2) },
      uFogStrength: fogStrengthUniform,
    },
    defines: useCrossFix ? { USE_TEXEL_MAX_CROSS: "" } : {},
    vertexShader: `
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
    `,
    fragmentShader: `
      precision highp float;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying float vViewDist;
      uniform sampler2D uTexture;
      uniform vec2 uTexRes;
      uniform vec3 uFogColor;
      uniform float uFogStrength;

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
        float distFactor = 1.0 - exp(-max(0.0, vViewDist - 6.0) * 0.0085);
        float winGlow = smoothstep(4.5, -9.36, vWorldPos.x) * smoothstep(8.5, 0.5, vWorldPos.z);
        float haze = clamp((distFactor * 0.42 + winGlow * 0.065) * uFogStrength, 0.0, 0.22);
        col = mix(col, uFogColor, haze);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.DoubleSide,
  });
}

export function createLibraryAcrylicMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uBodyTint: { value: new THREE.Color(0x6C665C) },
      uEdgeTint: { value: new THREE.Color(0xCFC9BE) },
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
