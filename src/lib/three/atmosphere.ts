import * as THREE from "three";

export type CloudPuff = readonly [x: number, y: number, radius: number, alpha: number];

/**
 * Compute responsive vertical FOV for narrow portrait viewports.
 */
export function computeResponsiveFov(
  aspect: number,
  baseFov: number,
  exponent = 0.08,
  maxFov = 58
): number {
  return aspect < 1.0
    ? Math.min(maxFov, baseFov / Math.pow(aspect, exponent))
    : baseFov;
}

/**
 * Compute normalized 0..1 portrait factor for mobile camera zoom-out.
 */
export function computePortraitZoomFactor(aspect: number): number {
  if (aspect >= 1.0) return 0;
  return Math.min(1, (1.0 - aspect) / 0.55);
}

/**
 * Generate a soft radial-gradient cloud sprite sheet texture on an offscreen canvas.
 */
export function createCloudTexture(
  puffs: readonly CloudPuff[],
  innerRgb: string,
  outerRgb: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    for (const [cx, cy, r, a] of puffs) {
      const grad = ctx.createRadialGradient(cx, cy, r * 0.12, cx, cy, r);
      grad.addColorStop(0, `rgba(${innerRgb}, ${a})`);
      grad.addColorStop(0.55, `rgba(${outerRgb}, ${a * 0.52})`);
      grad.addColorStop(1, `rgba(${outerRgb}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Build an InstancedBufferGeometry from a base quad geometry and per-cloud attributes.
 */
export function createInstancedCloudGeometry(
  baseGeo: THREE.PlaneGeometry,
  offsets: Float32Array,
  scales: Float32Array,
  speeds: Float32Array,
  opacities: Float32Array
): THREE.InstancedBufferGeometry {
  const instGeo = new THREE.InstancedBufferGeometry();
  instGeo.index = baseGeo.index;
  instGeo.attributes.position = baseGeo.attributes.position;
  instGeo.attributes.uv = baseGeo.attributes.uv;
  instGeo.setAttribute("aOffset", new THREE.InstancedBufferAttribute(offsets, 3));
  instGeo.setAttribute("aScale", new THREE.InstancedBufferAttribute(scales, 1));
  instGeo.setAttribute("aSpeed", new THREE.InstancedBufferAttribute(speeds, 1));
  instGeo.setAttribute("aOpacity", new THREE.InstancedBufferAttribute(opacities, 1));
  return instGeo;
}
