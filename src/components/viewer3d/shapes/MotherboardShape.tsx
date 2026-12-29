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

      {/* Asus X550L: exact left-side I/O order, SD slot, soldered DRAM, retention latches, BIOS SPI, CMOS, LIF & fan headers */}
      {isAsus && (
        <group>
          {/* 4 soldered black DRAM chips */}
          {[-0.22, -0.14, -0.06, 0.02].map((ox, i) => (
            <mesh key={i} position={[w * ox, h * 0.95, d * 0.16]}>
              <boxGeometry args={[1.1, h * 0.75, 1.35]} />
              <meshStandardMaterial color="#090d16" roughness={0.55} />
            </mesh>
          ))}
          {/* 1 open SO-DIMM slot + silver metal side retention latches */}
          <group position={[w * 0.18, h * 0.88, d * 0.2]}>
            <mesh>
              <boxGeometry args={[6.2, h * 1.1, 1.1]} />
              <meshStandardMaterial color="#334155" metalness={0.35} roughness={0.5} />
            </mesh>
            {[-3.22, 3.22].map((lx, i) => (
              <mesh key={i} position={[lx, h * 0.2, 0.8]}>
                <boxGeometry args={[0.22, h * 1.25, 2.2]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.18} />
              </mesh>
            ))}
          </group>

          {/* VRM inductors & solid capacitors */}
          {[-0.26, -0.19, -0.12].map((ox, i) => (
            <mesh key={`vrm-${i}`} position={[w * ox, h * 1.05, -d * 0.26]}>
              <boxGeometry args={[0.95, h * 1.45, 0.95]} />
              <meshStandardMaterial color="#475569" metalness={0.62} roughness={0.34} />
            </mesh>
          ))}
          {[-0.28, -0.21, -0.14, -0.07].map((ox, i) => (
            <mesh key={`cap-${i}`} position={[w * ox, h * 0.95, -d * 0.18]}>
              <cylinderGeometry args={[0.24, 0.24, h * 1.3, 10]} />
              <meshStandardMaterial color="#d97706" metalness={0.85} roughness={0.22} />
            </mesh>
          ))}

          {/* BIOS SPI SOIC-8 chip */}
          <mesh position={[w * 0.04, h * 0.88, -d * 0.28]}>
            <boxGeometry args={[0.68, h * 0.72, 0.56]} />
            <meshStandardMaterial color="#090d16" roughness={0.48} />
          </mesh>

          {/* CR2032 CMOS coin battery holder */}
          <group position={[w * 0.3, h * 0.92, -d * 0.12]}>
            <mesh>
              <cylinderGeometry args={[1.05, 1.05, h * 0.9, 18]} />
              <meshStandardMaterial color="#1e293b" roughness={0.65} />
            </mesh>
            <mesh position={[0, h * 0.28, 0]}>
              <cylinderGeometry args={[0.92, 0.92, h * 0.5, 18]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.94} roughness={0.16} />
            </mesh>
          </group>

          {/* White 6-pin LIF Power button connector */}
          <mesh position={[-w * 0.32, h * 0.95, -d * 0.36]}>
            <boxGeometry args={[1.35, h * 1.2, 0.65]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.45} />
          </mesh>

          {/* White 4-pin Fan header */}
          <mesh position={[-w * 0.18, h * 0.95, -d * 0.42]}>
            <boxGeometry args={[1.1, h * 1.25, 0.7]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.45} />
          </mesh>

          {/* Left-side I/O ports exact order from real X550LD REV. 2.0 (-Z rear -> +Z front):
              1. DC Jack barrel (rear-left)
              2. Wide louvered exhaust vent gap (aligned to cooler fin stack)
              3. VGA (blue D-Sub)
              4. HDMI (BEFORE RJ45!)
              5. RJ45 Ethernet (AFTER HDMI!)
              6. USB 3.0 (blue tongue)
              7. USB 3.0 (blue tongue) (DUAL USB 3.0!)
              8. Audio 3.5 mm combo jack */}
          <group position={[-w * 0.48, h * 1.2, 0]}>
            {/* 1. DC Jack barrel (rear-left) */}
            <mesh position={[0, 0, -d * 0.43]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.42, 0.42, 1.15, 14]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.22} />
            </mesh>
            {/* 3. VGA (blue D-Sub) */}
            <group position={[0, h * 0.2, -d * 0.06]}>
              <mesh>
                <boxGeometry args={[1.15, h * 2.2, 2.7]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.24} />
              </mesh>
              <mesh position={[-0.56, 0, 0]}>
                <boxGeometry args={[0.14, h * 1.65, 2.25]} />
                <meshStandardMaterial color="#2563eb" roughness={0.45} />
              </mesh>
            </group>
            {/* 4. HDMI (BEFORE RJ45) */}
            <mesh position={[0, -h * 0.05, d * 0.08]}>
              <boxGeometry args={[1.05, h * 1.5, 1.45]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
            </mesh>
            {/* 5. RJ45 Ethernet (AFTER HDMI) */}
            <mesh position={[0, h * 0.6, d * 0.2]}>
              <boxGeometry args={[1.25, h * 3.1, 1.65]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.22} />
            </mesh>
            {/* 6. USB 3.0 #1 - silver shell + blue tongue */}
            <group position={[0, h * 0.1, d * 0.33]}>
              <mesh>
                <boxGeometry args={[1.15, h * 1.9, 1.45]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.22} />
              </mesh>
              <mesh position={[-0.55, 0.04, 0]}>
                <boxGeometry args={[0.16, h * 0.65, 1.1]} />
                <meshStandardMaterial color="#0284c7" roughness={0.4} />
              </mesh>
            </group>
            {/* 7. USB 3.0 #2 - silver shell + blue tongue */}
            <group position={[0, h * 0.1, d * 0.43]}>
              <mesh>
                <boxGeometry args={[1.15, h * 1.9, 1.45]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.22} />
              </mesh>
              <mesh position={[-0.55, 0.04, 0]}>
                <boxGeometry args={[0.16, h * 0.65, 1.1]} />
                <meshStandardMaterial color="#0284c7" roughness={0.4} />
              </mesh>
            </group>
            {/* 8. Audio 3.5 mm combo jack */}
            <mesh position={[0, 0, d * 0.51]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.3, 0.3, 1.0, 12]} />
              <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.4} />
            </mesh>
          </group>

          {/* Wi-Fi mini PCIe card mounted next to blower fan (white sticker + twin coaxial antenna pads) */}
          <group position={[-w * 0.31, h * 0.96, d * 0.1]}>
            <mesh>
              <boxGeometry args={[2.6, h * 0.75, 2.8]} />
              <meshStandardMaterial color="#14532d" roughness={0.5} />
            </mesh>
            <mesh position={[0, h * 0.42, 0.15]}>
              <boxGeometry args={[2.1, 0.04, 1.8]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.6} />
            </mesh>
            {[-0.55, 0.55].map((ax, i) => (
              <mesh key={i} position={[ax, h * 0.46, -1.0]}>
                <cylinderGeometry args={[0.2, 0.2, 0.1, 10]} />
                <meshStandardMaterial color="#f59e0b" metalness={0.92} roughness={0.2} />
              </mesh>
            ))}
          </group>

          {/* Front-left recessed SD card reader slot */}
          <mesh position={[-w * 0.28, h * 0.75, d * 0.48]}>
            <boxGeometry args={[2.8, h * 1.1, 0.9]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.42} />
          </mesh>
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
