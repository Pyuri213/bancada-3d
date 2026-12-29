'use client';

import React, { Suspense, useEffect, useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import { getPcbTexture } from '../textures/pcbTextures';
import { createNotchedPcbGeometry } from './geometryHelpers';
import type { ShapeProps } from './types';

class TextureErrorBoundary extends React.Component<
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
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function CustomPcbTextureMesh({
  url,
  geometry,
  emissive,
  emissiveIntensity,
  opacity,
  transparent,
  depthWrite,
}: {
  url: string;
  geometry: React.ComponentProps<'mesh'>['geometry'];
  emissive: string;
  emissiveIntensity: number;
  opacity: number;
  transparent: boolean;
  depthWrite: boolean;
}) {
  const tex = useTexture(url);
  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshPhysicalMaterial
        map={tex}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        metalness={0.18}
        roughness={0.42}
        clearcoat={0.45}
        clearcoatRoughness={0.28}
        transparent={transparent}
        opacity={opacity}
        depthWrite={depthWrite}
      />
    </mesh>
  );
}

export function MotherboardShape({
  component,
  notebookId,
  size,
  viewMode,
  style,
}: ShapeProps) {
  const [w, h, d] = size;

  const isAsus = notebookId === 'asus-x550l';
  const isDell = notebookId === 'dell-inspiron-5558';
  const isLenovo = notebookId === 'lenovo-g450';
  const isHP = notebookId === 'hp-elitebook-x360-1030-g3';

  const pcbGeo = useMemo(
    () => createNotchedPcbGeometry(notebookId, w, h, d),
    [notebookId, w, h, d]
  );

  useEffect(() => {
    return () => {
      pcbGeo.dispose();
    };
  }, [pcbGeo]);

  const canvasTex = useMemo(
    () => (viewMode === 'normal' ? getPcbTexture(notebookId) : null),
    [notebookId, viewMode]
  );

  const customTextureUrl = (component as { textureUrl?: string }).textureUrl;

  const proceduralSlab = (
    <mesh geometry={pcbGeo} castShadow receiveShadow>
      <meshPhysicalMaterial
        map={canvasTex}
        color={canvasTex ? '#ffffff' : style.color}
        emissive={style.emissive}
        emissiveIntensity={style.emissiveIntensity}
        metalness={isHP ? 0.25 : 0.16}
        roughness={0.44}
        clearcoat={0.45}
        clearcoatRoughness={0.3}
        transparent={style.transparent}
        opacity={style.opacity}
        depthWrite={style.depthWrite}
      />
    </mesh>
  );

  return (
    <group>
      {customTextureUrl && customTextureUrl.trim() !== '' && viewMode === 'normal' ? (
        <TextureErrorBoundary fallback={proceduralSlab}>
          <Suspense fallback={proceduralSlab}>
            <CustomPcbTextureMesh
              url={customTextureUrl}
              geometry={pcbGeo}
              emissive={style.emissive}
              emissiveIntensity={style.emissiveIntensity}
              opacity={style.opacity}
              transparent={style.transparent}
              depthWrite={style.depthWrite}
            />
          </Suspense>
        </TextureErrorBoundary>
      ) : (
        proceduralSlab
      )}

      {/* CPU / SoC BGA Package */}
      <mesh position={[-w * 0.1, h * 0.9, -d * 0.08]}>
        <boxGeometry args={[Math.min(4.2, w * 0.16), h * 0.85, Math.min(4.2, d * 0.24)]} />
        <meshStandardMaterial
          color={isLenovo ? '#064e3b' : '#1e293b'}
          metalness={isLenovo ? 0.25 : 0.5}
          roughness={0.42}
        />
      </mesh>
      <mesh position={[-w * 0.1, h * 1.45, -d * 0.08]}>
        <boxGeometry args={[Math.min(2.2, w * 0.085), h * 0.5, Math.min(1.6, d * 0.11)]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.94} roughness={0.14} />
      </mesh>

      {/* Asus X550L: 4 soldered DRAM chips + 1 open SO-DIMM slot */}
      {isAsus && (
        <group>
          {[-0.22, -0.14, -0.06, 0.02].map((ox, i) => (
            <mesh key={i} position={[w * ox, h * 0.95, d * 0.16]}>
              <boxGeometry args={[1.1, h * 0.75, 1.35]} />
              <meshStandardMaterial color="#090d16" roughness={0.55} />
            </mesh>
          ))}
          <mesh position={[w * 0.18, h * 0.88, d * 0.2]}>
            <boxGeometry args={[6.2, h * 1.1, 1.1]} />
            <meshStandardMaterial color="#334155" metalness={0.35} roughness={0.5} />
          </mesh>
          {[-0.26, -0.06, 0.14, 0.3].map((oz, i) => (
            <mesh key={i} position={[-w * 0.47, h * 1.3, d * oz]}>
              <boxGeometry args={[1.1, h * 2.2, i === 2 ? 2.1 : 1.5]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
            </mesh>
          ))}
        </group>
      )}

      {/* Dell 5558 (AAL10 LA-B843P): 2 side-by-side SO-DIMM slots + VRM row */}
      {isDell && (
        <group>
          {[0.14, 0.28].map((oz, i) => (
            <mesh key={i} position={[w * 0.16, h * 0.9, d * oz]}>
              <boxGeometry args={[6.4, h * 1.15, 0.95]} />
              <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.48} />
            </mesh>
          ))}
          {[-0.26, -0.19, -0.12, -0.05].map((ox, i) => (
            <mesh key={i} position={[w * ox, h * 1.05, -d * 0.28]}>
              <boxGeometry args={[1.0, h * 1.4, 1.0]} />
              <meshStandardMaterial color="#475569" metalness={0.62} roughness={0.34} />
            </mesh>
          ))}
          <mesh position={[-w * 0.43, h * 1.15, -d * 0.38]}>
            <boxGeometry args={[1.4, h * 1.8, 1.2]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
          </mesh>
        </group>
      )}

      {/* Lenovo G450 (KIWA5 LA-5081P): chipset die + cap banks + CMOS coin holder */}
      {isLenovo && (
        <group>
          <mesh position={[w * 0.14, h * 0.9, -d * 0.08]}>
            <boxGeometry args={[3.1, h * 0.85, 3.1]} />
            <meshStandardMaterial color="#0f172a" roughness={0.42} />
          </mesh>
          {[-0.22, -0.12, -0.02, 0.08, 0.18].map((ox, i) => (
            <mesh key={i} position={[w * ox, h * 1.0, d * 0.24]}>
              <cylinderGeometry args={[0.32, 0.32, h * 1.4, 12]} />
              <meshStandardMaterial color="#d97706" metalness={0.85} roughness={0.22} />
            </mesh>
          ))}
          <mesh position={[w * 0.32, h * 0.95, d * 0.1]}>
            <cylinderGeometry args={[1.05, 1.05, h * 1.2, 18]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.18} />
          </mesh>
        </group>
      )}

      {/* HP x360 1030 G3: soldered LPDDR3 BGA, NO SO-DIMM slot, dual TB3 shields */}
      {isHP && (
        <group>
          {[-0.08, 0.08].map((ox, i) => (
            <mesh key={i} position={[w * ox, h * 0.92, d * 0.18]}>
              <boxGeometry args={[2.0, h * 0.8, 1.4]} />
              <meshStandardMaterial color="#090d16" roughness={0.5} />
            </mesh>
          ))}
          {[-0.18, 0.16].map((oz, i) => (
            <mesh key={i} position={[w * 0.44, h * 1.25, d * oz]}>
              <boxGeometry args={[1.5, h * 2.2, 2.0]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.18} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
