import * as THREE from "three";

export type CloudPuff = readonly [x: number, y: number, radius: number, alpha: number];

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
