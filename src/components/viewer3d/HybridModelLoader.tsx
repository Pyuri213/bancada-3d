'use client';

import React, { Suspense, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface HybridModelLoaderProps {
  modelUrl?: string;
  targetSize: [number, number, number];
  rotationOffset?: [number, number, number];
  fallback: React.ReactElement;
}

class GltfErrorBoundary extends React.Component<
  { fallback: React.ReactElement; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactElement; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function GltfModelMesh({
  url,
  targetSize,
  rotationOffset = [0, 0, 0],
}: {
  url: string;
  targetSize: [number, number, number];
  rotationOffset?: [number, number, number];
}) {
  const gltf = useGLTF(url);
  const [rx, ry, rz] = rotationOffset;
  const [tx, ty, tz] = targetSize;

  const { cloned, scale, centerOffset } = useMemo(() => {
    const sceneClone = gltf.scene.clone(true);

    // Apply requested rotationOffset (degrees) before measuring bounds
    const wrapper = new THREE.Group();
    sceneClone.rotation.set(
      THREE.MathUtils.degToRad(rx),
      THREE.MathUtils.degToRad(ry),
      THREE.MathUtils.degToRad(rz)
    );
    wrapper.add(sceneClone);
    wrapper.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(wrapper);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const sx = size.x > 0.0001 ? size.x : 1;
    const sy = size.y > 0.0001 ? size.y : 1;
    const sz = size.z > 0.0001 ? size.z : 1;

    // Uniform scale so the .glb fits proportionally inside targetSize without squashing
    const uniformScale = Math.min(tx / sx, ty / sy, tz / sz);

    return {
      cloned: wrapper,
      scale: uniformScale,
      centerOffset: [
        -center.x * uniformScale,
        -center.y * uniformScale,
        -center.z * uniformScale,
      ] as [number, number, number],
    };
  }, [gltf.scene, rx, ry, rz, tx, ty, tz]);

  return (
    <group position={centerOffset} scale={scale}>
      <primitive object={cloned} />
    </group>
  );
}

/**
 * Only invokes useGLTF when modelUrl is a non-empty string.
 * Normalizes scale & centering via THREE.Box3 and applies rotationOffset (degrees).
 * Silently falls back to the detailed procedural shape on load error or when omitted.
 */
export function HybridModelLoader({
  modelUrl,
  targetSize,
  rotationOffset,
  fallback,
}: HybridModelLoaderProps) {
  if (!modelUrl || modelUrl.trim() === '') {
    return fallback;
  }

  return (
    <GltfErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <GltfModelMesh
          url={modelUrl}
          targetSize={targetSize}
          rotationOffset={rotationOffset}
        />
      </Suspense>
    </GltfErrorBoundary>
  );
}
