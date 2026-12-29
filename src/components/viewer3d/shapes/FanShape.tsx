'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ShapeProps } from './types';

function SpinningCurvedRotor({
  radius,
  height,
  position,
  bladeColor,
  speed = 2.6,
}: {
  radius: number;
  height: number;
  position: [number, number, number];
  bladeColor: string;
  speed?: number;
}) {
  const rotorRef = useRef<THREE.Group>(null);
  const blades = useMemo(() => Array.from({ length: 9 }, (_, i) => i), []);

  useFrame((_, delta) => {
    if (rotorRef.current) {
      rotorRef.current.rotation.y += delta * speed;
    }
  });

  return (
    <group position={position} ref={rotorRef}>
      {/* Dark rotor hub */}
      <mesh castShadow>
        <cylinderGeometry args={[radius * 0.36, radius * 0.38, height, 18]} />
        <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.35} />
      </mesh>
      {/* Center metallic bearing cap */}
      <mesh position={[0, height * 0.52, 0]}>
        <cylinderGeometry args={[radius * 0.16, radius * 0.16, 0.04, 14]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
      </mesh>
      {/* Curved angled blades */}
      {blades.map((idx) => {
        const angle = (idx / blades.length) * Math.PI * 2;
        return (
          <group key={idx} rotation={[0, angle, 0]}>
            <mesh
              position={[radius * 0.64, 0, radius * 0.08]}
              rotation={[0.32, 0.28, 0]}
            >
              <boxGeometry args={[radius * 0.62, height * 0.52, radius * 0.16]} />
              <meshStandardMaterial
                color={bladeColor}
                metalness={0.32}
                roughness={0.52}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export function FanShape({ notebookId, size, mainMaterial }: ShapeProps) {
  const [w, h, d] = size;
  const isDual =
    notebookId === 'hp-elitebook-x360-1030-g3' || w > d * 2.1;

  if (isDual) {
    const fanR = Math.min(d * 0.42, w * 0.15);
    const offsetX = w * 0.3;
    return (
      <group>
        {/* Base aluminum manifold plate */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[w, h * 0.42, d]} />
          {mainMaterial}
        </mesh>

        {/* Dual side-by-side micro-fans */}
        {[-offsetX, offsetX].map((fx, idx) => (
          <group key={idx} position={[fx, h * 0.16, 0]}>
            {/* Rounded blower housing */}
            <mesh>
              <cylinderGeometry args={[fanR * 1.12, fanR * 1.15, h * 0.72, 24]} />
              <meshStandardMaterial color="#1e293b" metalness={0.68} roughness={0.34} />
            </mesh>
            {/* Dark recessed well */}
            <mesh position={[0, h * 0.24, 0]}>
              <cylinderGeometry args={[fanR * 0.9, fanR * 0.9, h * 0.26, 24]} />
              <meshStandardMaterial color="#020617" roughness={0.92} />
            </mesh>
            <SpinningCurvedRotor
              radius={fanR * 0.86}
              height={h * 0.46}
              position={[0, h * 0.24, 0]}
              bladeColor="#64748b"
              speed={idx === 0 ? 3.2 : -3.2}
            />
            {/* Corner screw tabs */}
            {[-1, 1].map((sx) => (
              <mesh
                key={sx}
                position={[sx * fanR * 0.92, -h * 0.08, fanR * 0.85]}
              >
                <cylinderGeometry args={[0.22, 0.22, h * 0.24, 10]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Central copper bridge + twin heatpipes */}
        <mesh position={[0, h * 0.26, 0]}>
          <boxGeometry args={[w * 0.22, h * 0.45, d * 0.56]} />
          <meshStandardMaterial color="#c2410c" metalness={0.84} roughness={0.25} />
        </mesh>
        <mesh position={[0, h * 0.36, d * 0.16]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[h * 0.2, h * 0.2, w * 0.62, 12]} />
          <meshStandardMaterial color="#ea580c" metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh position={[0, h * 0.36, -d * 0.16]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[h * 0.2, h * 0.2, w * 0.58, 12]} />
          <meshStandardMaterial color="#f97316" metalness={0.86} roughness={0.22} />
        </mesh>
      </group>
    );
  }

  const fanR = Math.min(w, d) * 0.39;
  return (
    <group>
      {/* Blower housing slab */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h * 0.66, d]} />
        {mainMaterial}
      </mesh>
      {/* Rounded blower ring */}
      <mesh position={[w * 0.05, h * 0.14, 0]}>
        <cylinderGeometry args={[fanR * 1.08, fanR * 1.12, h * 0.72, 24]} />
        <meshStandardMaterial color="#1e293b" metalness={0.62} roughness={0.38} />
      </mesh>
      {/* Recessed dark airflow well */}
      <mesh position={[w * 0.05, h * 0.36, 0]}>
        <cylinderGeometry args={[fanR * 0.88, fanR * 0.88, h * 0.24, 24]} />
        <meshStandardMaterial color="#020617" roughness={0.92} />
      </mesh>
      {/* Spinning blades */}
      <SpinningCurvedRotor
        radius={fanR * 0.85}
        height={h * 0.42}
        position={[w * 0.05, h * 0.32, 0]}
        bladeColor="#475569"
      />
      {/* Copper heatpipe rail */}
      <mesh
        position={[w * 0.26, h * 0.36, -d * 0.12]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[h * 0.18, h * 0.18, w * 0.72, 12]} />
        <meshStandardMaterial color="#ea580c" metalness={0.88} roughness={0.2} />
      </mesh>
      {/* Exhaust radiator fin duct */}
      <group position={[-w * 0.38, h * 0.06, -d * 0.2]}>
        <mesh>
          <boxGeometry args={[w * 0.22, h * 0.86, d * 0.46]} />
          <meshStandardMaterial color="#475569" metalness={0.82} roughness={0.3} />
        </mesh>
        {[-0.32, -0.16, 0, 0.16, 0.32].map((fz, i) => (
          <mesh key={i} position={[0, 0, d * 0.46 * fz]}>
            <boxGeometry args={[w * 0.24, h * 0.9, 0.06]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.22} />
          </mesh>
        ))}
      </group>
      {/* Mounting screw tabs */}
      {[
        [w * 0.42, d * 0.4],
        [-w * 0.42, d * 0.4],
        [w * 0.42, -d * 0.4],
      ].map(([sx, sz], i) => (
        <mesh key={i} position={[sx, -h * 0.12, sz]}>
          <cylinderGeometry args={[0.3, 0.3, h * 0.28, 10]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.24} />
        </mesh>
      ))}
    </group>
  );
}
