'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getScrewNumberTexture } from '../textures/asusLabels';
import { createSpiralBlowerGeometry } from './geometryHelpers';
import type { ShapeProps } from './types';

function SpinningCurvedRotor({
  radius,
  height,
  position,
  bladeColor,
  speed = 2.6,
  enabled = true,
}: {
  radius: number;
  height: number;
  position: [number, number, number];
  bladeColor: string;
  speed?: number;
  enabled?: boolean;
}) {
  const rotorRef = useRef<THREE.Group>(null);
  const blades = useMemo(() => Array.from({ length: 9 }, (_, i) => i), []);

  useFrame((_, delta) => {
    if (rotorRef.current && enabled) {
      rotorRef.current.rotation.y += delta * speed;
    }
  });

  return (
    <group position={position} ref={rotorRef}>
      <mesh castShadow>
        <cylinderGeometry args={[radius * 0.36, radius * 0.38, height, 18]} />
        <meshStandardMaterial color="#1e293b" metalness={0.58} roughness={0.32} />
      </mesh>
      <mesh position={[0, height * 0.52, 0]}>
        <cylinderGeometry args={[radius * 0.16, radius * 0.16, 0.04, 14]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.2} />
      </mesh>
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
                metalness={0.35}
                roughness={0.48}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export function FanShape({
  notebookId,
  size,
  mainMaterial,
  fanSpinEnabled = true,
}: ShapeProps) {
  const [w, h, d] = size;
  const isDual = notebookId === 'hp-elitebook-x360-1030-g3' || w > d * 2.1;
  const isAsus = notebookId === 'asus-x550l';

  const singleRadius = Math.min(w, d) * 0.39;
  const spiralGeo = useMemo(
    () => createSpiralBlowerGeometry(singleRadius, h * 0.7),
    [singleRadius, h]
  );

  // Asus X550L exclusive 4-wire fan harness & continuous copper heatpipe
  const asusWireGeos = useMemo(() => {
    if (!isAsus) return [];
    const colors = ['#111827', '#ef4444', '#eab308', '#3b82f6'];
    return colors.map((color, idx) => {
      const zOff = (idx - 1.5) * 0.11;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(w * 0.12, h * 0.08, d * 0.25 + zOff),
        new THREE.Vector3(w * 0.26, h * 0.16, d * 0.38 + zOff),
        new THREE.Vector3(w * 0.36, h * 0.05, d * 0.44 + zOff),
        new THREE.Vector3(w * 0.45, -h * 0.08, d * 0.48 + zOff),
      ]);
      return {
        color,
        geo: new THREE.TubeGeometry(curve, 14, 0.055, 6, false),
      };
    });
  }, [isAsus, w, h, d]);

  const asusHeatpipeGeo = useMemo(() => {
    if (!isAsus) return null;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-w * 0.4, h * 0.26, -d * 0.22),
      new THREE.Vector3(-w * 0.12, h * 0.32, -d * 0.28),
      new THREE.Vector3(w * 0.25, h * 0.36, -d * 0.14),
      new THREE.Vector3(w * 0.56, h * 0.28, d * 0.12),
    ]);
    return new THREE.TubeGeometry(curve, 20, Math.max(0.16, h * 0.18), 10, false);
  }, [isAsus, w, h, d]);

  const screwTexs = useMemo(() => {
    if (!isAsus) return [];
    return ([1, 2, 3, 4] as const).map((n) => getScrewNumberTexture(n));
  }, [isAsus]);

  useEffect(() => {
    return () => {
      spiralGeo.dispose();
      for (const item of asusWireGeos) item.geo.dispose();
      asusHeatpipeGeo?.dispose();
    };
  }, [spiralGeo, asusWireGeos, asusHeatpipeGeo]);

  if (isDual) {
    const fanR = Math.min(d * 0.42, w * 0.15);
    const offsetX = w * 0.3;
    return (
      <group>
        {/* Base aluminum manifold plate */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[w, h * 0.4, d]} />
          {mainMaterial}
        </mesh>

        {[-offsetX, offsetX].map((fx, idx) => (
          <group key={idx} position={[fx, h * 0.16, 0]}>
            <mesh>
              <cylinderGeometry args={[fanR * 1.12, fanR * 1.15, h * 0.72, 24]} />
              <meshStandardMaterial color="#1e293b" metalness={0.72} roughness={0.3} />
            </mesh>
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
              enabled={fanSpinEnabled}
            />
            {[-1, 1].map((sx) => (
              <mesh
                key={sx}
                position={[sx * fanR * 0.92, -h * 0.08, fanR * 0.85]}
              >
                <cylinderGeometry args={[0.22, 0.22, h * 0.24, 10]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.22} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Polished copper bridge + twin heatpipes */}
        <mesh position={[0, h * 0.26, 0]}>
          <boxGeometry args={[w * 0.22, h * 0.45, d * 0.56]} />
          <meshStandardMaterial color="#d97706" metalness={0.92} roughness={0.18} />
        </mesh>
        <mesh position={[0, h * 0.36, d * 0.16]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[h * 0.2, h * 0.2, w * 0.62, 14]} />
          <meshStandardMaterial color="#ea580c" metalness={0.94} roughness={0.16} />
        </mesh>
        <mesh position={[0, h * 0.36, -d * 0.16]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[h * 0.2, h * 0.2, w * 0.58, 14]} />
          <meshStandardMaterial color="#f97316" metalness={0.92} roughness={0.18} />
        </mesh>
      </group>
    );
  }

  return (
    <group>
      {/* Spiral snail-shell blower housing */}
      <mesh geometry={spiralGeo} position={[w * 0.06, -h * 0.02, 0]} castShadow receiveShadow>
        {mainMaterial}
      </mesh>
      {/* Recessed dark airflow well */}
      <mesh position={[w * 0.08, h * 0.3, 0]}>
        <cylinderGeometry args={[singleRadius * 0.86, singleRadius * 0.86, h * 0.22, 24]} />
        <meshStandardMaterial color="#020617" roughness={0.92} />
      </mesh>
      {/* Spinning blades */}
      <SpinningCurvedRotor
        radius={singleRadius * 0.82}
        height={h * 0.4}
        position={[w * 0.08, h * 0.28, 0]}
        bladeColor="#475569"
        enabled={fanSpinEnabled}
      />
      {/* Polished copper heatpipe rail */}
      <mesh
        position={[w * 0.24, h * 0.34, -d * 0.12]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[h * 0.18, h * 0.18, w * 0.7, 14]} />
        <meshStandardMaterial color="#ea580c" metalness={0.94} roughness={0.16} />
      </mesh>
      {/* Exhaust radiator fin duct */}
      <group position={[-w * 0.38, h * 0.06, -d * 0.2]}>
        <mesh>
          <boxGeometry args={[w * 0.22, h * 0.84, d * 0.46]} />
          <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.28} />
        </mesh>
        {[-0.32, -0.16, 0, 0.16, 0.32].map((fz, i) => (
          <mesh key={i} position={[0, 0, d * 0.46 * fz]}>
            <boxGeometry args={[w * 0.24, h * 0.88, 0.06]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
          </mesh>
        ))}
      </group>
      {/* Mounting screw tabs */}
      {[
        [w * 0.42, d * 0.38],
        [-w * 0.42, d * 0.38],
        [w * 0.42, -d * 0.38],
      ].map(([sx, sz], i) => (
        <mesh key={i} position={[sx, -h * 0.12, sz]}>
          <cylinderGeometry args={[0.3, 0.3, h * 0.28, 10]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.22} />
        </mesh>
      ))}

      {/* Asus X550L exclusive: continuous copper heatpipe, 4-wire harness & 1–4 numbered heatsink screws */}
      {isAsus && (
        <group>
          {asusHeatpipeGeo && (
            <mesh geometry={asusHeatpipeGeo}>
              <meshStandardMaterial color="#ea580c" metalness={0.94} roughness={0.16} />
            </mesh>
          )}
          {/* 4-wire fan cable harness (black GND, red VCC, yellow tach, blue PWM) */}
          {asusWireGeos.map((wItem, i) => (
            <mesh key={i} geometry={wItem.geo}>
              <meshStandardMaterial color={wItem.color} roughness={0.5} />
            </mesh>
          ))}
          {/* CPU heatsink retention bracket + stamped screws 1, 2, 3, 4 */}
          <group position={[w * 0.56, h * 0.18, d * 0.14]}>
            <mesh>
              <boxGeometry args={[2.6, h * 0.18, 2.6]} />
              <meshStandardMaterial color="#64748b" metalness={0.82} roughness={0.3} />
            </mesh>
            {[
              [-1.0, -1.0],
              [1.0, -1.0],
              [-1.0, 1.0],
              [1.0, 1.0],
            ].map(([sx, sz], i) => (
              <mesh key={i} position={[sx, h * 0.16, sz]}>
                <cylinderGeometry args={[0.34, 0.34, h * 0.2, 14]} />
                <meshStandardMaterial
                  map={screwTexs[i] ?? null}
                  color={screwTexs[i] ? '#ffffff' : '#cbd5e1'}
                  metalness={0.65}
                  roughness={0.3}
                />
              </mesh>
            ))}
          </group>
        </group>
      )}
    </group>
  );
}
