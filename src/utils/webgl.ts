import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import type { CameraPose, LoadedAsset, ModelStats } from '../types/viewer';

let cachedIsSoftwareGl: boolean | null = null;

/**
 * Probes the GPU renderer string once to detect software WebGL (SwiftShader,
 * llvmpipe, WARP). Used solely to scale rendering cost (DPR, antialiasing,
 * shadows, damping) without altering scene content or UI.
 */
export function detectSoftwareGl(): boolean {
  if (cachedIsSoftwareGl !== null) {
    return cachedIsSoftwareGl;
  }

  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedIsSoftwareGl = true;
      return true;
    }

    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererParam = debugExt
      ? debugExt.UNMASKED_RENDERER_WEBGL
      : gl.RENDERER;
    const gpuName = String(gl.getParameter(rendererParam) || '');

    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedIsSoftwareGl =
      /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpuName);
  } catch {
    cachedIsSoftwareGl = false;
  }

  return cachedIsSoftwareGl;
}

/**
 * Dispose all geometries, materials, and texture maps inside an Object3D tree.
 */
export function disposeObject3D(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      geometries.add(mesh.geometry);
    }
    if (mesh.material) {
      const matList = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      for (const mat of matList) {
        materials.add(mat);
        for (const value of Object.values(mat)) {
          if (value instanceof THREE.Texture) {
            textures.add(value);
          }
        }
      }
    }
  });

  textures.forEach((tex) => tex.dispose());
  materials.forEach((mat) => mat.dispose());
  geometries.forEach((geo) => geo.dispose());
}

/**
 * Computes triangle count, mesh count, unique material count, and bounding dimensions.
 */
export function extractModelStats(
  root: THREE.Object3D,
  name: string,
  animationCount: number,
  rawSize: THREE.Vector3,
  fileSizeBytes?: number,
  isDefaultShowcase?: boolean,
): ModelStats {
  let meshCount = 0;
  let triangleCount = 0;
  const materialSet = new Set<string>();

  root.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      meshCount += 1;
      const geo = child.geometry;
      if (geo) {
        if (geo.index) {
          triangleCount += Math.floor(geo.index.count / 3);
        } else {
          const pos = geo.getAttribute('position');
          if (pos) {
            triangleCount += Math.floor(pos.count / 3);
          }
        }
      }
      if (Array.isArray(child.material)) {
        child.material.forEach((m) => materialSet.add(m.uuid));
      } else if (child.material) {
        materialSet.add(child.material.uuid);
      }
    }
  });

  return {
    name,
    meshCount,
    materialCount: materialSet.size,
    triangleCount,
    animationCount,
    dimensions: {
      width: Number(rawSize.x.toFixed(2)),
      height: Number(rawSize.y.toFixed(2)),
      depth: Number(rawSize.z.toFixed(2)),
    },
    fileSizeBytes,
    isDefaultShowcase,
  };
}

/**
 * Centers a loaded model on X/Z, places its lowest vertex flush on y = 0,
 * and scales it proportionally to fit comfortably in the studio stage.
 */
export function normalizeAndGroundModel(
  rawScene: THREE.Group,
  targetExtent = 2.4,
): {
  wrappedScene: THREE.Group;
  rawSize: THREE.Vector3;
  boundsCenter: THREE.Vector3;
  boundsSize: THREE.Vector3;
  boundingSphereRadius: number;
} {
  rawScene.updateMatrixWorld(true);
  const rawBox = new THREE.Box3().setFromObject(rawScene);

  // Guard against empty or degenerate geometry
  if (rawBox.isEmpty()) {
    const wrappedScene = new THREE.Group();
    wrappedScene.add(rawScene);
    return {
      wrappedScene,
      rawSize: new THREE.Vector3(1, 1, 1),
      boundsCenter: new THREE.Vector3(0, 0.5, 0),
      boundsSize: new THREE.Vector3(1, 1, 1),
      boundingSphereRadius: 0.86,
    };
  }

  const rawSize = rawBox.getSize(new THREE.Vector3());
  const rawCenter = rawBox.getCenter(new THREE.Vector3());
  const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z, 0.0001);
  const scale = targetExtent / maxDim;

  // Apply centering and scaling inside an inner pivot group so original
  // GLTF animation tracks targeting rawScene's children remain intact.
  const pivot = new THREE.Group();
  rawScene.position.set(
    -rawCenter.x,
    -rawBox.min.y,
    -rawCenter.z,
  );
  pivot.add(rawScene);
  pivot.scale.setScalar(scale);

  // Enable clean shadow casting/receiving on all meshes
  rawScene.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = true;
      child.receiveShadow = true;

      const mats = Array.isArray(child.material)
        ? child.material
        : [child.material];
      mats.forEach((mat) => {
        if (mat instanceof THREE.MeshStandardMaterial) {
          mat.envMapIntensity = 1.05;
        }
      });
    }
  });

  pivot.updateMatrixWorld(true);
  const normalizedBox = new THREE.Box3().setFromObject(pivot);
  const boundsSize = normalizedBox.getSize(new THREE.Vector3());
  const boundsCenter = normalizedBox.getCenter(new THREE.Vector3());
  const sphere = normalizedBox.getBoundingSphere(new THREE.Sphere());

  return {
    wrappedScene: pivot,
    rawSize,
    boundsCenter,
    boundsSize,
    boundingSphereRadius: Math.max(sphere.radius, 0.35),
  };
}

/**
 * Computes an ideal studio three-quarter hero framing pose that fits the
 * entire bounding sphere cleanly inside the viewport frustum.
 */
export function computeIdealCameraPose(
  boundsCenter: THREE.Vector3,
  boundsSize: THREE.Vector3,
  fovDeg: number,
  aspect: number,
): CameraPose {
  const halfHeight = Math.max(boundsSize.y * 0.5, 0.35);
  const halfWidth = Math.max(boundsSize.x * 0.5, boundsSize.z * 0.5, 0.35);
  const vFov = THREE.MathUtils.degToRad(fovDeg);
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * Math.max(aspect, 0.65));

  const distV = halfHeight / Math.tan(vFov / 2);
  const distH = halfWidth / Math.tan(hFov / 2);
  const baseDistance = Math.max(distV, distH) * 1.95;
  const clampedDistance = Math.max(baseDistance, 2.8);

  // Classic 3/4 studio elevation: slightly right and elevated above horizon
  const direction = new THREE.Vector3(0.72, 0.42, 0.88).normalize();
  const target = new THREE.Vector3(0, boundsCenter.y * 0.96, 0);
  const position = target.clone().addScaledVector(direction, clampedDistance);

  return { position, target };
}

/**
 * Applies or clears wireframe rendering on every mesh material inside a scene
 * without mutating shared base material references incorrectly.
 */
export function setModelWireframe(root: THREE.Object3D, enabled: boolean): void {
  root.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      const mats = Array.isArray(child.material)
        ? child.material
        : [child.material];
      mats.forEach((mat) => {
        if ('wireframe' in mat) {
          (mat as THREE.MeshStandardMaterial).wireframe = enabled;
          mat.needsUpdate = true;
        }
      });
    }
  });
}

let sharedDracoLoader: DRACOLoader | null = null;

function getDracoLoader(): DRACOLoader {
  if (!sharedDracoLoader) {
    sharedDracoLoader = new DRACOLoader();
    sharedDracoLoader.setDecoderPath(
      'https://www.gstatic.com/draco/versioned/decoders/1.5.7/',
    );
  }
  return sharedDracoLoader;
}

/**
 * Parses a local .glb or .gltf File directly in memory using ArrayBuffer
 * and GLTFLoader.parse (with Draco decoder support for compressed assets).
 */
export async function loadLocalGltfFile(
  file: File,
  assetId: number,
): Promise<LoadedAsset> {
  const lower = file.name.toLowerCase();
  if (!lower.endsWith('.glb') && !lower.endsWith('.gltf')) {
    throw new Error('Please select a valid .glb or .gltf 3D model file.');
  }

  const buffer = await file.arrayBuffer();
  const loader = new GLTFLoader();
  loader.setDRACOLoader(getDracoLoader());

  const gltf = await new Promise<{
    scene: THREE.Group;
    animations: THREE.AnimationClip[];
  }>((resolve, reject) => {
    loader.parse(
      buffer,
      '',
      (result) => resolve(result),
      (err) => reject(err instanceof Error ? err : new Error(String(err))),
    );
  });

  const normalized = normalizeAndGroundModel(gltf.scene, 2.4);
  const cleanName = file.name.replace(/\.(glb|gltf)$/i, '');
  const stats = extractModelStats(
    normalized.wrappedScene,
    cleanName,
    gltf.animations.length,
    normalized.rawSize,
    file.size,
    false,
  );

  return {
    id: assetId,
    name: file.name,
    scene: normalized.wrappedScene,
    animations: gltf.animations,
    boundsCenter: normalized.boundsCenter,
    boundsSize: normalized.boundsSize,
    boundingSphereRadius: normalized.boundingSphereRadius,
    stats,
  };
}

export function formatTriangleCount(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1)}M`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1)}k`;
  }
  return String(count);
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  if (bytes >= 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${bytes} B`;
}
