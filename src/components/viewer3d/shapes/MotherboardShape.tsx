'use client';

import React from 'react';
import type { ShapeProps } from './types';

export function MotherboardShape({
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

  // Distinct authentic PCB color per model in normal mode
  let pcbColor = style.color;
  if (viewMode === 'normal') {
    if (isAsus) pcbColor = '#0f4c5c'; // Teal-blue PCB
    else if (isDell) pcbColor = '#065f46'; // Emerald-green PCB
    else if (isLenovo) pcbColor = '#14532d'; // Classic green PCB
    else if (isHP) pcbColor = '#1e293b'; // Matte slate-black PCB
  }

  return (
    <group>
      {/* Main PCB slab */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial
          color={pcbColor}
          emissive={style.emissive}
          emissiveIntensity={style.emissiveIntensity}
          metalness={isHP ? 0.3 : 0.2}
          roughness={0.5}
          transparent={style.transparent}
          opacity={style.opacity}
          depthWrite={style.depthWrite}
        />
      </mesh>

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
        <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.14} />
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
          {/* 1 open SO-DIMM slot */}
          <mesh position={[w * 0.18, h * 0.88, d * 0.2]}>
            <boxGeometry args={[6.2, h * 1.1, 1.1]} />
            <meshStandardMaterial color="#334155" metalness={0.35} roughness={0.5} />
          </mesh>
          {/* Side I/O shields */}
          {[-0.26, -0.06, 0.14, 0.3].map((oz, i) => (
            <mesh key={i} position={[-w * 0.47, h * 1.3, d * oz]}>
              <boxGeometry args={[1.1, h * 2.2, i === 2 ? 2.1 : 1.5]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
            </mesh>
          ))}
        </group>
      )}

      {/* Dell 5558: 2 side-by-side SO-DIMM slots + VRM row */}
      {isDell && (
        <group>
          {[0.14, 0.28].map((oz, i) => (
            <mesh key={i} position={[w * 0.16, h * 0.9, d * oz]}>
              <boxGeometry args={[6.4, h * 1.15, 0.95]} />
              <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.48} />
            </mesh>
          ))}
          {/* Distinct VRM inductors */}
          {[-0.26, -0.19, -0.12, -0.05].map((ox, i) => (
            <mesh key={i} position={[w * ox, h * 1.05, -d * 0.28]}>
              <boxGeometry args={[1.0, h * 1.4, 1.0]} />
              <meshStandardMaterial color="#475569" metalness={0.62} roughness={0.34} />
            </mesh>
          ))}
          {/* Rear-left DC jack header */}
          <mesh position={[-w * 0.43, h * 1.15, -d * 0.38]}>
            <boxGeometry args={[1.4, h * 1.8, 1.2]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
          </mesh>
        </group>
      )}

      {/* Lenovo G450: Socket P carrier + GM45/GL40 chipset + CMOS coin battery */}
      {isLenovo && (
        <group>
          {/* Chipset die */}
          <mesh position={[w * 0.14, h * 0.9, -d * 0.08]}>
            <boxGeometry args={[3.1, h * 0.85, 3.1]} />
            <meshStandardMaterial color="#0f172a" roughness={0.42} />
          </mesh>
          {/* Large SMD capacitor banks */}
          {[-0.22, -0.12, -0.02, 0.08, 0.18].map((ox, i) => (
            <mesh key={i} position={[w * ox, h * 1.0, d * 0.24]}>
              <cylinderGeometry args={[0.32, 0.32, h * 1.4, 12]} />
              <meshStandardMaterial color="#d97706" metalness={0.8} roughness={0.25} />
            </mesh>
          ))}
          {/* CMOS coin battery holder */}
          <mesh position={[w * 0.32, h * 0.95, d * 0.1]}>
            <cylinderGeometry args={[1.05, 1.05, h * 1.2, 18]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      )}

      {/* HP x360 1030 G3: compact soldered CPU+LPDDR3, NO SO-DIMM slot, dual TB3 shields */}
      {isHP && (
        <group>
          {/* Soldered LPDDR3 BGA packages */}
          {[-0.08, 0.08].map((ox, i) => (
            <mesh key={i} position={[w * ox, h * 0.92, d * 0.18]}>
              <boxGeometry args={[2.0, h * 0.8, 1.4]} />
              <meshStandardMaterial color="#090d16" roughness={0.5} />
            </mesh>
          ))}
          {/* Dual Thunderbolt / USB-C controller shields on right side */}
          {[-0.18, 0.16].map((oz, i) => (
            <mesh key={i} position={[w * 0.44, h * 1.25, d * oz]}>
              <boxGeometry args={[1.5, h * 2.2, 2.0]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.2} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
