import type * as THREE from 'three';

export type LightingPreset = 'city' | 'studio' | 'dramatic';

export interface ModelDimensions {
  width: number;
  height: number;
  depth: number;
}

export interface ModelStats {
  name: string;
  meshCount: number;
  materialCount: number;
  triangleCount: number;
  animationCount: number;
  dimensions: ModelDimensions;
  fileSizeBytes?: number;
  isDefaultShowcase?: boolean;
}

export interface LoadedAsset {
  id: number;
  name: string;
  scene: THREE.Group;
  animations: THREE.AnimationClip[];
  boundsCenter: THREE.Vector3;
  boundsSize: THREE.Vector3;
  boundingSphereRadius: number;
  stats: ModelStats;
}

export interface CameraPose {
  position: THREE.Vector3;
  target: THREE.Vector3;
}
