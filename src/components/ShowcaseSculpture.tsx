import * as THREE from 'three';
import { extractModelStats } from '../utils/webgl';
import type { LoadedAsset } from '../types/viewer';

/**
 * Generates a composite multi-part studio calibration sculpture (orbital gimbal
 * totem) shown before the user loads their own .GLB/.GLTF file.
 * Built with distinct metallic, brushed brass, satin titanium, and matte
 * ceramic roughness steps so reflections and contact shadows read clearly.
 */
export function buildShowcaseSculpture(assetId = 0): LoadedAsset {
  const root = new THREE.Group();
  root.name = 'StudioCalibrationArtifact';

  const matteSlateMat = new THREE.MeshStandardMaterial({
    color: '#252932',
    roughness: 0.78,
    metalness: 0.14,
  });

  const satinTitaniumMat = new THREE.MeshStandardMaterial({
    color: '#9aa3b2',
    roughness: 0.34,
    metalness: 0.88,
  });

  const brushedBrassMat = new THREE.MeshStandardMaterial({
    color: '#c9a15d',
    roughness: 0.24,
    metalness: 0.94,
  });

  const obsidianCoreMat = new THREE.MeshPhysicalMaterial({
    color: '#1b1f27',
    roughness: 0.12,
    metalness: 0.92,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  const ceramicRingMat = new THREE.MeshStandardMaterial({
    color: '#d4d7dd',
    roughness: 0.62,
    metalness: 0.05,
  });

  // 1. Wide chamfered base plinth (grounded cleanly at y = 0)
  const baseProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.92, 0.0),
    new THREE.Vector2(0.95, 0.04),
    new THREE.Vector2(0.88, 0.14),
    new THREE.Vector2(0.76, 0.16),
    new THREE.Vector2(0.72, 0.22),
    new THREE.Vector2(0.0, 0.22),
  ];
  const baseGeo = new THREE.LatheGeometry(baseProfile, 64);
  const baseMesh = new THREE.Mesh(baseGeo, matteSlateMat);
  baseMesh.name = 'BasePlinth';
  root.add(baseMesh);

  // 2. Inset brass collar trim ring on the plinth
  const collarGeo = new THREE.TorusGeometry(0.74, 0.022, 16, 64);
  const collarMesh = new THREE.Mesh(collarGeo, brushedBrassMat);
  collarMesh.rotation.x = Math.PI / 2;
  collarMesh.position.y = 0.165;
  collarMesh.name = 'BrassCollar';
  root.add(collarMesh);

  // 3. Six recessed perimeter hex fasteners around plinth (InstancedMesh)
  const boltGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.024, 6);
  const bolts = new THREE.InstancedMesh(boltGeo, satinTitaniumMat, 6);
  bolts.name = 'BaseFasteners';
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    dummy.position.set(Math.cos(angle) * 0.81, 0.145, Math.sin(angle) * 0.81);
    dummy.rotation.set(0, -angle, 0);
    dummy.updateMatrix();
    bolts.setMatrixAt(i, dummy.matrix);
  }
  bolts.computeBoundingSphere();
  root.add(bolts);

  // 4. Central tapered pedestal stem
  const stemProfile = [
    new THREE.Vector2(0.0, 0.22),
    new THREE.Vector2(0.28, 0.22),
    new THREE.Vector2(0.22, 0.34),
    new THREE.Vector2(0.11, 0.56),
    new THREE.Vector2(0.14, 0.62),
    new THREE.Vector2(0.0, 0.62),
  ];
  const stemGeo = new THREE.LatheGeometry(stemProfile, 48);
  const stemMesh = new THREE.Mesh(stemGeo, satinTitaniumMat);
  stemMesh.name = 'PedestalStem';
  root.add(stemMesh);

  // 5. Outer chamfered support cradle arc (half-torus)
  const cradleGeo = new THREE.TorusGeometry(0.82, 0.048, 20, 72, Math.PI);
  const cradleMesh = new THREE.Mesh(cradleGeo, matteSlateMat);
  cradleMesh.rotation.z = Math.PI;
  cradleMesh.position.y = 1.42;
  cradleMesh.name = 'SupportCradle';
  root.add(cradleMesh);

  // 6. Dual lateral pivot trunnions holding the outer brass ring
  const trunnionGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.22, 24);
  const leftTrunnion = new THREE.Mesh(trunnionGeo, satinTitaniumMat);
  leftTrunnion.rotation.z = Math.PI / 2;
  leftTrunnion.position.set(-0.77, 1.42, 0);
  leftTrunnion.name = 'LeftTrunnion';
  root.add(leftTrunnion);

  const rightTrunnion = leftTrunnion.clone();
  rightTrunnion.position.x = 0.77;
  rightTrunnion.name = 'RightTrunnion';
  root.add(rightTrunnion);

  // 7. Tilted primary gimbal ring (brushed brass)
  const gimbalGroup = new THREE.Group();
  gimbalGroup.position.set(0, 1.42, 0);
  gimbalGroup.rotation.set(0.28, 0.35, -0.18);
  gimbalGroup.name = 'GimbalAssembly';

  const outerRingGeo = new THREE.TorusGeometry(0.68, 0.042, 24, 96);
  const outerRingMesh = new THREE.Mesh(outerRingGeo, brushedBrassMat);
  outerRingMesh.name = 'OuterBrassRing';
  gimbalGroup.add(outerRingMesh);

  // 8. Inner counter-rotated matte ceramic meridian ring
  const innerRingGeo = new THREE.TorusGeometry(0.51, 0.032, 20, 72);
  const innerRingMesh = new THREE.Mesh(innerRingGeo, ceramicRingMat);
  innerRingMesh.rotation.y = Math.PI / 2;
  innerRingMesh.rotation.x = 0.45;
  innerRingMesh.name = 'InnerCeramicRing';
  gimbalGroup.add(innerRingMesh);

  // 9. Fine calibration axle rods joining inner ring to core
  const axleGeo = new THREE.CylinderGeometry(0.018, 0.018, 1.02, 16);
  const axleMesh = new THREE.Mesh(axleGeo, satinTitaniumMat);
  axleMesh.rotation.z = Math.PI / 4;
  axleMesh.name = 'CalibrationAxle';
  gimbalGroup.add(axleMesh);

  // 10. Hero suspended core (chamfered dodecahedral/icosahedral reflector)
  const coreGeo = new THREE.IcosahedronGeometry(0.31, 1);
  const coreMesh = new THREE.Mesh(coreGeo, obsidianCoreMat);
  coreMesh.name = 'ReflectiveCore';
  gimbalGroup.add(coreMesh);

  // 11. Equator accent band wrapping the reflective core
  const coreBandGeo = new THREE.TorusGeometry(0.325, 0.016, 12, 48);
  const coreBandMesh = new THREE.Mesh(coreBandGeo, brushedBrassMat);
  coreBandMesh.rotation.x = Math.PI / 2;
  coreBandMesh.name = 'CoreEquatorBand';
  gimbalGroup.add(coreBandMesh);

  root.add(gimbalGroup);

  root.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.InstancedMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const boundsSize = box.getSize(new THREE.Vector3());
  const boundsCenter = box.getCenter(new THREE.Vector3());
  const sphere = box.getBoundingSphere(new THREE.Sphere());

  const stats = extractModelStats(
    root,
    'Studio Gimbal',
    0,
    boundsSize,
    undefined,
    true,
  );

  return {
    id: assetId,
    name: 'Studio Gimbal',
    scene: root,
    animations: [],
    boundsCenter,
    boundsSize,
    boundingSphereRadius: sphere.radius,
    stats,
  };
}
