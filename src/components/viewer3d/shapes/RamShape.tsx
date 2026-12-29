'use client';

import React from 'react';
import type { ShapeProps } from './types';

export function RamShape({ component, notebookId, size, mainMaterial }: ShapeProps) {
  const [w, h, d] = size;
  const isAsus = notebookId === 'asus-x550l';
  const isDual =
    component.name.toLowerCase().includes('2x') || h >= 0.4;

  const stick = (yOffset: number) => (
    <group position={[0, yOffset, 0]}>
      {/* SO-DIMM PCB stick */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, isDual ? h * 0.36 : h * 0.82, d]} />
        {mainMaterial}
      </mesh>
      {/* Gold contact edge fingers (split by key notch) */}
      <mesh position={[-w * 0.24, 0, d * 0.48]}>
        <boxGeometry args={[w * 0.44, isDual ? h * 0.38 : h * 0.86, 0.22]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh position={[w * 0.24, 0, d * 0.48]}>
        <boxGeometry args={[w * 0.44, isDual ? h * 0.38 : h * 0.86, 0.22]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.92} roughness={0.2} />
      </mesh>
      {/* Side retention notches */}
      {[-w * 0.49, w * 0.49].map((nx, i) => (
        <mesh key={i} position={[nx, 0, 0]}>
          <boxGeometry args={[0.18, isDual ? h * 0.4 : h * 0.9, 0.55]} />
          <meshStandardMaterial color="#020617" roughness={0.9} />
        </mesh>
      ))}
      {/* Asus X550L silver metal side retention latches */}
      {isAsus &&
        [-1, 1].map((side) => (
          <mesh key={side} position={[side * (w * 0.52), 0.02, -d * 0.05]}>
            <boxGeometry args={[0.24, Math.max(h * 1.15, 0.32), d * 0.65]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.18} />
          </mesh>
        ))}
      {/* DRAM IC chips (4 across) */}
      {[-0.33, -0.11, 0.11, 0.33].map((ox, i) => (
        <mesh key={i} position={[w * ox, isDual ? h * 0.24 : h * 0.46, -d * 0.08]}>
          <boxGeometry args={[w * 0.16, 0.09, d * 0.46]} />
          <meshStandardMaterial color="#090d16" roughness={0.55} />
        </mesh>
      ))}
    </group>
  );

  if (isDual) {
    return (
      <group>
        {stick(-h * 0.26)}
        {stick(h * 0.22)}
      </group>
    );
  }

  return stick(0);
}
