import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Grid,
  Lightformer,
  OrbitControls,
} from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { ErrorBoundary } from './ErrorBoundary';
import { computeIdealCameraPose, setModelWireframe } from '../utils/webgl';
import type { CameraPose, LightingPreset, LoadedAsset } from '../types/viewer';

interface SceneContentProps {
  asset: LoadedAsset;
  lightingPreset: LightingPreset;
  autoRotate: boolean;
  wireframe: boolean;
  showGrid: boolean;
  resetSignal: number;
  activeAnimationIndex: number;
  isPlayingAnimation: boolean;
  isSoftwareGl: boolean;
}

function ProceduralStudioEnvironment({
  dramatic = false,
}: {
  dramatic?: boolean;
}) {
  return (
    <Environment resolution={256} frames={1} environmentIntensity={dramatic ? 0.72 : 1.0}>
      {/* Overhead diffused softbox */}
      <Lightformer
        form="rect"
        intensity={dramatic ? 1.8 : 2.6}
        color="#f8f4ed"
        position={[0, 8, 1]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[10, 6, 1]}
      />
      {/* Warm key side panel */}
      <Lightformer
        form="rect"
        intensity={dramatic ? 3.2 : 2.2}
        color="#ffe8cc"
        position={[7, 3.5, 4]}
        rotation={[0, -Math.PI / 2.6, 0]}
        scale={[6, 5, 1]}
      />
      {/* Cool fill panel */}
      <Lightformer
        form="rect"
        intensity={dramatic ? 0.6 : 1.4}
        color="#bcd4f5"
        position={[-7, 2.5, 3]}
        rotation={[0, Math.PI / 2.8, 0]}
        scale={[6, 4.5, 1]}
      />
      {/* Crisp back rim strip */}
      <Lightformer
        form="ring"
        intensity={dramatic ? 3.4 : 1.9}
        color="#dce8ff"
        position={[-2, 4, -7]}
        rotation={[0.25, 0, 0]}
        scale={6}
      />
      {/* Low subtle ground bounce */}
      <Lightformer
        form="rect"
        intensity={dramatic ? 0.25 : 0.45}
        color="#2a2f38"
        position={[0, -4, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[20, 20, 1]}
      />
    </Environment>
  );
}

function StudioEnvironment({ preset }: { preset: LightingPreset }) {
  if (preset === 'studio') {
    return <ProceduralStudioEnvironment dramatic={false} />;
  }

  if (preset === 'dramatic') {
    return <ProceduralStudioEnvironment dramatic={true} />;
  }

  return (
    <ErrorBoundary fallback={<ProceduralStudioEnvironment dramatic={false} />}>
      <Suspense fallback={<ProceduralStudioEnvironment dramatic={false} />}>
        <Environment preset="city" environmentIntensity={0.95} />
      </Suspense>
    </ErrorBoundary>
  );
}

const STUDIO_BG = '#12151a';

export function SceneContent({
  asset,
  lightingPreset,
  autoRotate,
  wireframe,
  showGrid,
  resetSignal,
  activeAnimationIndex,
  isPlayingAnimation,
  isSoftwareGl,
}: SceneContentProps) {
  const { camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const targetPoseRef = useRef<CameraPose | null>(null);
  const isFirstMountRef = useRef(true);

  // Cache floor radial texture once and dispose on unmount
  const floorMaterial = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(256, 256, 24, 256, 256, 256);
      grad.addColorStop(0, '#20242c');
      grad.addColorStop(0.5, '#171a20');
      grad.addColorStop(1, '#12151a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.92,
      metalness: 0.06,
      envMapIntensity: 0.3,
    });
    return { mat, texture };
  }, []);

  useEffect(() => {
    return () => {
      floorMaterial.texture.dispose();
      floorMaterial.mat.dispose();
    };
  }, [floorMaterial]);

  // Apply wireframe toggle cleanly whenever asset or flag changes
  useEffect(() => {
    setModelWireframe(asset.scene, wireframe);
  }, [asset, wireframe]);

  // Manage embedded GLTF animation mixer lifecycle
  useEffect(() => {
    if (asset.animations.length === 0) {
      mixerRef.current = null;
      return;
    }

    const mixer = new THREE.AnimationMixer(asset.scene);
    const clip =
      asset.animations[activeAnimationIndex] ?? asset.animations[0];
    const action = mixer.clipAction(clip);
    action.reset().play();
    mixer.timeScale = isPlayingAnimation ? 1 : 0;
    mixerRef.current = mixer;

    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(asset.scene);
      if (mixerRef.current === mixer) {
        mixerRef.current = null;
      }
    };
  }, [asset, activeAnimationIndex]);

  useEffect(() => {
    if (mixerRef.current) {
      mixerRef.current.timeScale = isPlayingAnimation ? 1 : 0;
    }
  }, [isPlayingAnimation]);

  // Compute and trigger smooth camera auto-centering whenever asset loads or reset requested
  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const fov = persp.fov || 40;
    const aspect = size.width / Math.max(size.height, 1);
    const pose = computeIdealCameraPose(
      asset.boundsCenter,
      asset.boundsSize,
      fov,
      aspect,
    );

    if (isFirstMountRef.current) {
      // Snap cleanly on initial load so the first rendered frame is already framed
      camera.position.copy(pose.position);
      if (controlsRef.current) {
        controlsRef.current.target.copy(pose.target);
        controlsRef.current.update();
      } else {
        camera.lookAt(pose.target);
      }
      targetPoseRef.current = null;
      isFirstMountRef.current = false;
    } else {
      targetPoseRef.current = pose;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asset.id, resetSignal]);

  // Subtle turntable / gimbal motion + animation mixer + smooth camera damping
  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    if (mixerRef.current) {
      mixerRef.current.update(delta);
    }

    // Gentle orbital drift for the default calibration gimbal only
    if (asset.stats.isDefaultShowcase) {
      const gimbal = asset.scene.getObjectByName('GimbalAssembly');
      if (gimbal) {
        const t = state.clock.getElapsedTime();
        gimbal.rotation.y = 0.35 + Math.sin(t * 0.35) * 0.28;
        gimbal.rotation.x = 0.28 + Math.cos(t * 0.28) * 0.1;
      }
    }

    // Smoothly interpolate camera pose on auto-center / reset
    const goal = targetPoseRef.current;
    const controls = controlsRef.current;
    if (goal && controls) {
      const lambda = isSoftwareGl ? 14 : 6.5;
      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        goal.position.x,
        lambda,
        delta,
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        goal.position.y,
        lambda,
        delta,
      );
      camera.position.z = THREE.MathUtils.damp(
        camera.position.z,
        goal.position.z,
        lambda,
        delta,
      );
      controls.target.x = THREE.MathUtils.damp(
        controls.target.x,
        goal.target.x,
        lambda,
        delta,
      );
      controls.target.y = THREE.MathUtils.damp(
        controls.target.y,
        goal.target.y,
        lambda,
        delta,
      );
      controls.target.z = THREE.MathUtils.damp(
        controls.target.z,
        goal.target.z,
        lambda,
        delta,
      );
      controls.update();

      const posDist = camera.position.distanceToSquared(goal.position);
      const targetDist = controls.target.distanceToSquared(goal.target);
      if (posDist < 0.0005 && targetDist < 0.0005) {
        camera.position.copy(goal.position);
        controls.target.copy(goal.target);
        controls.update();
        targetPoseRef.current = null;
      }
    }
  });

  const isDramatic = lightingPreset === 'dramatic';
  const contactShadowScale = Math.max(
    asset.boundsSize.x,
    asset.boundsSize.z,
    1.8,
  ) * 3.1;
  const maxDim = Math.max(
    asset.boundsSize.x,
    asset.boundsSize.y,
    asset.boundsSize.z,
    1.5,
  );
  const minDistance = Math.max(maxDim * 0.45, 0.7);
  const maxDistance = Math.max(maxDim * 9.5, 16);

  return (
    <>
      <color attach="background" args={[STUDIO_BG]} />
      <fog attach="fog" args={[STUDIO_BG, 14, 42]} />

      <StudioEnvironment preset={lightingPreset} />

      {/* Warm/cool balanced studio 3-point lighting rig */}
      <hemisphereLight
        args={['#c9d8f0', '#1d2028', isDramatic ? 0.35 : 0.6]}
      />

      <directionalLight
        position={[5.5, 7.5, 5.2]}
        intensity={isDramatic ? 3.1 : 2.1}
        color="#fff1df"
        castShadow={!isSoftwareGl}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={0.5}
        shadow-camera-far={28}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={3}
      />

      {/* Cool rim backlight separates dark silhouettes from studio background */}
      <directionalLight
        position={[-5.5, 4.2, -6.0]}
        intensity={isDramatic ? 1.85 : 1.05}
        color="#bfd6ff"
      />

      {/* Active 3D Model (default studio gimbal or user-loaded .GLB/.GLTF) */}
      <primitive object={asset.scene} />

      {/* Grounded contact shadows directly beneath y = 0 */}
      <ContactShadows
        key={`shadows-${asset.id}`}
        position={[0, 0.002, 0]}
        opacity={isDramatic ? 0.72 : 0.58}
        scale={contactShadowScale}
        blur={2.15}
        far={Math.max(asset.boundsSize.y * 2.2, 4.2)}
        resolution={isSoftwareGl ? 256 : 512}
        color="#050608"
        frames={
          !isSoftwareGl && asset.animations.length > 0 && isPlayingAnimation
            ? Infinity
            : 1
        }
      />

      {/* Dark studio cyclorama floor disc */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.002, 0]}
        receiveShadow
        material={floorMaterial.mat}
      >
        <circleGeometry args={[36, 64]} />
      </mesh>

      {/* Optional crisp architectural reference grid */}
      {showGrid && (
        <Grid
          position={[0, 0.004, 0]}
          args={[24, 24]}
          cellSize={0.5}
          cellThickness={0.55}
          cellColor="#262b35"
          sectionSize={2.0}
          sectionThickness={0.9}
          sectionColor="#3a4252"
          fadeDistance={16}
          fadeStrength={1.6}
          infiniteGrid={false}
        />
      )}

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping={!isSoftwareGl}
        dampingFactor={0.055}
        autoRotate={autoRotate && !isSoftwareGl}
        autoRotateSpeed={0.95}
        minDistance={minDistance}
        maxDistance={maxDistance}
        maxPolarAngle={Math.PI * 0.94}
        enablePan
        onStart={() => {
          // Always yield immediately to manual user interaction
          targetPoseRef.current = null;
        }}
      />
    </>
  );
}
