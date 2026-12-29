'use client';

import React, { Suspense, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';

interface HybridModelLoaderProps {
  modelUrl?: string;
  targetSize: [number, number, number];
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
}: {
  url: string;
  targetSize: [number, number, number];
}) {
  const gltf = useGLTF(url);
  const cloned = useMemo(() => gltf.scene.clone(true), [gltf.scene]);

  return (
    <primitive
      object={cloned}
      scale={[
        targetSize[0] / Math.max(1, targetSize[0]),
        targetSize[1] / Math.max(1, targetSize[1]),
        targetSize[2] / Math.max(1, targetSize[2]),
      ]}
    />
  );
}

/**
 * Only invokes useGLTF when modelUrl is a non-empty string.
 * Silently falls back to the detailed procedural shape on load error or when omitted.
 */
export function HybridModelLoader({
  modelUrl,
  targetSize,
  fallback,
}: HybridModelLoaderProps) {
  if (!modelUrl || modelUrl.trim() === '') {
    return fallback;
  }

  return (
    <GltfErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <GltfModelMesh url={modelUrl} targetSize={targetSize} />
      </Suspense>
    </GltfErrorBoundary>
  );
}
