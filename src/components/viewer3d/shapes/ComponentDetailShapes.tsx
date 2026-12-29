'use client';

import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { ShapeProps } from './types';

export function BatteryShape({ notebookId, size, mainMaterial, style }: ShapeProps) {
  const [w, h, d] = size;
  const isFlatLiPo = notebookId === 'hp-elitebook-x360-1030-g3' || h <= 0.8;

  if (isFlatLiPo) {
    // Wide thin flat black BM04XL Li-Po pack (HP x360)
    return (
      <group>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[w, h * 0.88, d]} />
          <meshStandardMaterial
            color="#0f172a"
            emissive={style.emissive}
            emissiveIntensity={style.emissiveIntensity}
            metalness={0.18}
            roughness={0.62}
            transparent={style.transparent}
            opacity={style.opacity}
          />
        </mesh>
        {/* 4 flat pouch dividers */}
        {[-0.25, 0, 0.25].map((ox, i) => (
          <mesh key={i} position={[w * ox, h * 0.48, 0]}>
            <boxGeometry args={[0.18, 0.04, d * 0.94]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        ))}
        {/* Warning stripe */}
        <mesh position={[-w * 0.2, h * 0.5, 0]}>
          <boxGeometry args={[w * 0.28, 0.04, d * 0.2]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.25} />
        </mesh>
        {/* Connector tab pointing toward motherboard */}
        <mesh position={[w * 0.08, 0, -d * 0.52]}>
          <boxGeometry args={[2.6, h * 0.55, 0.7]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.75} roughness={0.28} />
        </mesh>
      </group>
    );
  }

  // Multi-cell cylindrical Li-Ion pack (Asus, Dell, Lenovo)
  const cellCount = w > 22 ? 4 : 3;
  const cellW = (w * 0.94) / cellCount;
  return (
    <group>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h * 0.72, d]} />
        {mainMaterial}
      </mesh>
      {Array.from({ length: cellCount }).map((_, idx) => {
        const cx = -w * 0.47 + cellW * (idx + 0.5);
        return (
          <mesh key={idx} position={[cx, h * 0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[d * 0.44, d * 0.44, cellW * 0.9, 14]} />
            <meshStandardMaterial
              color="#1f2937"
              metalness={0.25}
              roughness={0.58}
              transparent={style.transparent}
              opacity={style.opacity}
            />
          </mesh>
        );
      })}
      {/* Multi-pin connector tab */}
      <mesh position={[w * 0.16, 0, d * 0.52]}>
        <boxGeometry args={[2.2, h * 0.48, 0.65]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.75} roughness={0.3} />
      </mesh>
    </group>
  );
}

export function Ssd25Shape({ size, mainMaterial, style }: ShapeProps) {
  const [w, h, d] = size;
  return (
    <group>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        {mainMaterial}
      </mesh>
      {/* Brushed top label plate */}
      <mesh position={[0, h * 0.52, 0]}>
        <boxGeometry args={[w * 0.74, 0.04, d * 0.68]} />
        <meshStandardMaterial
          color="#e2e8f0"
          metalness={0.25}
          roughness={0.55}
          transparent={style.transparent}
          opacity={style.opacity}
        />
      </mesh>
      {/* Dual SATA data + power connector tabs */}
      <mesh position={[w * 0.48, -h * 0.1, -d * 0.16]}>
        <boxGeometry args={[0.38, h * 0.4, d * 0.24]} />
        <meshStandardMaterial color="#0f172a" roughness={0.6} />
      </mesh>
      <mesh position={[w * 0.48, -h * 0.1, d * 0.18]}>
        <boxGeometry args={[0.38, h * 0.4, d * 0.18]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.8} roughness={0.25} />
      </mesh>
    </group>
  );
}

export function SsdM2Shape({ size, mainMaterial }: ShapeProps) {
  const [w, h, d] = size;
  return (
    <group>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        {mainMaterial}
      </mesh>
      {/* Gold M-key contact edge */}
      <mesh position={[-w * 0.48, 0, 0]}>
        <boxGeometry args={[0.36, h * 0.96, d * 0.94]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.92} roughness={0.2} />
      </mesh>
      {/* Controller chip (silver shield) */}
      <mesh position={[-w * 0.2, h * 0.56, 0]}>
        <boxGeometry args={[w * 0.18, 0.12, d * 0.72]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.22} />
      </mesh>
      {/* NAND flash chip */}
      <mesh position={[w * 0.18, h * 0.56, 0]}>
        <boxGeometry args={[w * 0.4, 0.12, d * 0.78]} />
        <meshStandardMaterial color="#090d16" roughness={0.48} />
      </mesh>
      {/* Standoff screw notch */}
      <mesh position={[w * 0.49, h * 0.1, 0]}>
        <cylinderGeometry args={[0.25, 0.25, h * 1.1, 10]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
      </mesh>
    </group>
  );
}

export function OddDriveShape({ size, mainMaterial }: ShapeProps) {
  const [w, h, d] = size;
  return (
    <group>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        {mainMaterial}
      </mesh>
      {/* Optical spindle ring */}
      <mesh position={[0, h * 0.52, 0]}>
        <cylinderGeometry args={[Math.min(w, d) * 0.28, Math.min(w, d) * 0.28, 0.05, 24]} />
        <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.4} />
      </mesh>
      {/* Front plastic bezel + tiny eject button */}
      <mesh position={[w * 0.49, 0, 0]}>
        <boxGeometry args={[0.3, h * 1.06, d * 0.99]} />
        <meshStandardMaterial color="#0f172a" roughness={0.55} />
      </mesh>
      <mesh position={[w * 0.51, 0, d * 0.12]}>
        <boxGeometry args={[0.16, h * 0.34, 0.9]} />
        <meshStandardMaterial color="#64748b" metalness={0.4} roughness={0.4} />
      </mesh>
    </group>
  );
}

export function DcJackShape({ notebookId, size, mainMaterial }: ShapeProps) {
  const [w, h, d] = size;
  const isDellCable = notebookId === 'dell-inspiron-5558';

  const wireGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, -d * 0.4),
      new THREE.Vector3(w * 0.4, 0.2, 0),
      new THREE.Vector3(-w * 0.2, 0.1, d * 0.35),
      new THREE.Vector3(w * 0.3, 0, d * 0.48),
    ]);
    return new THREE.TubeGeometry(curve, 14, 0.12, 8, false);
  }, [w, d]);

  useEffect(() => {
    return () => {
      wireGeo.dispose();
    };
  }, [wireGeo]);

  return (
    <group>
      {/* Barrel jack housing */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w * (isDellCable ? 0.8 : 1), h, isDellCable ? 1.8 : d]} />
        {mainMaterial}
      </mesh>
      {/* Metallic barrel opening */}
      <mesh position={[-w * 0.4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[h * 0.38, h * 0.38, 0.65, 16]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Dell KD4T9 flexible curved cable harness */}
      {isDellCable && (
        <mesh geometry={wireGeo}>
          <meshStandardMaterial color="#ef4444" roughness={0.55} />
        </mesh>
      )}
    </group>
  );
}

export function UsbCPortShape({ size, mainMaterial }: ShapeProps) {
  const [w, h, d] = size;
  return (
    <group>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        {mainMaterial}
      </mesh>
      {/* Dual oval metallic USB-C Thunderbolt 3 ports */}
      {[-d * 0.26, d * 0.26].map((pz, i) => (
        <mesh key={i} position={[w * 0.42, 0, pz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[h * 0.38, h * 0.38, 0.55, 14]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.18} />
        </mesh>
      ))}
    </group>
  );
}

export function PowerBoardShape({ size, mainMaterial }: ShapeProps) {
  const [w, h, d] = size;
  return (
    <group>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        {mainMaterial}
      </mesh>
      {/* Micro-tactile power switch */}
      <mesh position={[0, h * 0.65, 0]}>
        <cylinderGeometry args={[0.36, 0.42, Math.max(h, 0.24), 14]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.7} roughness={0.28} />
      </mesh>
      {/* Tiny status LED */}
      <mesh position={[Math.min(0.9, w * 0.28), h * 0.65, 0]}>
        <boxGeometry args={[0.25, 0.12, 0.25]} />
        <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={0.85} />
      </mesh>
    </group>
  );
}

export function HingeShape({ notebookId, size, mainMaterial }: ShapeProps) {
  const [w, h, d] = size;
  const is360 = notebookId === 'hp-elitebook-x360-1030-g3';

  return (
    <group>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h * 0.36, d * 0.46]} />
        {mainMaterial}
      </mesh>
      {[-w * 0.42, w * 0.42].map((hx, idx) => (
        <group key={idx} position={[hx, h * 0.12, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[h * 0.44, h * 0.44, w * 0.15, 16]} />
            <meshStandardMaterial
              color={is360 ? '#f1f5f9' : '#cbd5e1'}
              metalness={is360 ? 0.96 : 0.85}
              roughness={is360 ? 0.12 : 0.26}
            />
          </mesh>
          {is360 && (
            <mesh position={[0, 0, d * 0.34]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[h * 0.38, h * 0.38, w * 0.15, 16]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.14} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

export function DisplayShape({ size, mainMaterial, viewMode, style }: ShapeProps) {
  const [w, h, d] = size;
  return (
    <group>
      {/* Outer lid / bezel frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        {mainMaterial}
      </mesh>
      {/* Slightly recessed glossy screen panel */}
      <mesh position={[0, -h * 0.015, d * 0.52]}>
        <planeGeometry args={[w * 0.91, h * 0.87]} />
        <meshStandardMaterial
          color="#0c192c"
          metalness={0.68}
          roughness={0.14}
          emissive="#083344"
          emissiveIntensity={viewMode === 'normal' ? 0.28 : 0.08}
          transparent={style.transparent}
          opacity={style.transparent ? Math.min(0.42, style.opacity + 0.12) : 0.96}
        />
      </mesh>
      {/* Webcam dot */}
      <mesh position={[0, h * 0.465, d * 0.53]}>
        <cylinderGeometry args={[0.22, 0.22, 0.05, 12]} />
        <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={0.65} />
      </mesh>
    </group>
  );
}

export function TouchpadShape({ size, mainMaterial }: ShapeProps) {
  const [w, h, d] = size;
  return (
    <group>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        {mainMaterial}
      </mesh>
      {/* Button bar */}
      <mesh position={[0, h * 0.52, d * 0.42]}>
        <boxGeometry args={[w * 0.92, 0.04, d * 0.14]} />
        <meshStandardMaterial color="#0f172a" roughness={0.45} />
      </mesh>
    </group>
  );
}

export function CpuChipShape({ size, mainMaterial }: ShapeProps) {
  const [w, h, d] = size;
  return (
    <group>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h * 0.55, d]} />
        {mainMaterial}
      </mesh>
      {/* Metallic heatspreader */}
      <mesh position={[0, h * 0.42, 0]}>
        <boxGeometry args={[w * 0.72, h * 0.45, d * 0.52]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.18} />
      </mesh>
      {/* Gold pin-1 triangle marker */}
      <mesh position={[-w * 0.36, h * 0.32, d * 0.36]}>
        <boxGeometry args={[0.35, 0.08, 0.35]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.92} roughness={0.2} />
      </mesh>
    </group>
  );
}
