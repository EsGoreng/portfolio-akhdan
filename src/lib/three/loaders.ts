import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { STAGE_ASSET_PATHS } from "@/config/stage3d";

export interface ThreeLoaders {
  loadTextureAsync: (
    url: string,
    colorSpace?: THREE.ColorSpace
  ) => Promise<THREE.Texture>;
  loadGltfAsync: (url: string) => Promise<GLTF>;
  dispose: () => void;
}

/**
 * Create shared GLTF/DRACO and Texture loaders bound to a WebGLRenderer.
 */
export function createThreeLoaders(
  renderer: THREE.WebGLRenderer
): ThreeLoaders {
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath(STAGE_ASSET_PATHS.dracoDecoder);

  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);

  const texLoader = new THREE.TextureLoader();
  const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const loadTextureAsync = (
    url: string,
    colorSpace: THREE.ColorSpace = THREE.NoColorSpace
  ) =>
    new Promise<THREE.Texture>((resolve, reject) => {
      texLoader.load(
        url,
        (tex) => {
          tex.colorSpace = colorSpace;
          tex.flipY = false;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.anisotropy = maxAnisotropy;
          tex.needsUpdate = true;
          resolve(tex);
        },
        undefined,
        reject
      );
    });

  const loadGltfAsync = (url: string) =>
    new Promise<GLTF>((resolve, reject) => {
      gltfLoader.load(url, resolve, undefined, reject);
    });

  return {
    loadTextureAsync,
    loadGltfAsync,
    dispose: () => {
      dracoLoader.dispose();
    },
  };
}

/**
 * Recursively dispose geometries, materials, and texture uniforms in an Object3D tree.
 */
export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const materials = Array.isArray(mesh.material)
      ? mesh.material
      : mesh.material
        ? [mesh.material]
        : [];
    for (const mat of materials) {
      const stdMat = mat as THREE.MeshBasicMaterial;
      if (stdMat.map) stdMat.map.dispose();
      if (mat instanceof THREE.ShaderMaterial) {
        for (const uniform of Object.values(mat.uniforms)) {
          if (uniform?.value instanceof THREE.Texture) {
            uniform.value.dispose();
          }
        }
      }
      mat.dispose();
    }
  });
}
