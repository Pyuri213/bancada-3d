'use client';

import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { ShapeProps } from './types';

export function HeatpipeShape({ notebookId, size, mainMaterial }: ShapeProps) {
  const [w, h, d] = size;
  const isLenovoChipset = notebookId === 'lenovo-g450';

  const tubeGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-w * 0.4, h * 0.3, d * 0.2),
      new THREE.Vector3(-w * 0.1, h * 0.38, -d * 0.05),
      new THREE.Vector3(w * 0.25, h * 0.32, -d * 0.12),
      new THREE.Vector3(w * 0.42, h * 0.28, -d * 0.28),
    ]);
    return new THREE.TubeGeometry(curve, 18, Math.max(0.14, h * 0.24), 10, false);
  }, [w, h, d]);

  useEffect(() => {
    return () => {
      tubeGeo.dispose();
    };
  }, [tubeGeo]);

  if (isLenovoChipset) {
    // Dual copper plate + visible blue thermal pad over GM45/GL40 chipset
    return (
      <group>
        {/* Base copper plate */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[w, h * 0.55, d]} />
          {mainMaterial}
        </mesh>
        {/* Visible blue thermal pad */}
        <mesh position={[0, h * 0.36, 0]}>
          <boxGeometry args={[w * 0.72, h * 0.36, d * 0.72]} />
          <meshStandardMaterial color="#0284c7" metalness={0.08} roughness={0.78} />
        </mesh>
        {/* Upper copper coldplate cap */}
        <mesh position={[0, h * 0.58, 0]}>
          <boxGeometry args={[w * 0.64, h * 0.2, d * 0.64]} />
          <meshStandardMaterial color="#ea580c" metalness={0.86} roughness={0.22} />
        </mesh>
      </group>
    );
  }

  return (
    <group>
      {/* Coldplate base */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h * 0.5, d]} />
        {mainMaterial}
      </mesh>
      {/* Curved copper heatpipe */}
      <mesh geometry={tubeGeo}>
        <meshStandardMaterial color="#ea580c" metalness={0.88} roughness={0.2} />
      </mesh>
      {/* Fin radiator stack */}
      <mesh position={[w * 0.38, h * 0.28, -d * 0.25]}>
        <boxGeometry args={[w * 0.22, h * 0.68, d * 0.4]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.28} />
      </mesh>
    </group>
  );
}
