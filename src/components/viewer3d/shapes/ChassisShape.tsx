'use client';

import React from 'react';
import { KeyboardKeyMatrix } from './KeyboardShape';
import type { ShapeProps } from './types';

export function ChassisShape({
  component,
  notebookId,
  size,
  viewMode,
  style,
}: ShapeProps) {
  const [w, h, d] = size;
  const isHP = notebookId === 'hp-elitebook-x360-1030-g3';
  const isAsus = notebookId === 'asus-x550l';
  const isLenovo = notebookId === 'lenovo-g450';
  const isBase = component.layer === 0 && w > 26;

  // Model-authentic finish in normal mode
  const finishColor =
    viewMode === 'normal'
      ? isHP
        ? '#cbd5e1' // CNC silver aluminum
        : isLenovo
          ? '#1e293b' // Chunky matte charcoal
          : '#273244' // Matte textured dark slate
      : style.color;

  const metalness = isHP && viewMode === 'normal' ? 0.82 : 0.16;
  const roughness = isHP && viewMode === 'normal' ? 0.24 : 0.72;

  return (
    <group>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial
          color={finishColor}
          emissive={style.emissive}
          emissiveIntensity={style.emissiveIntensity}
          metalness={metalness}
          roughness={roughness}
          transparent={style.transparent}
          opacity={style.opacity}
          depthWrite={style.depthWrite}
        />
      </mesh>

      {/* HP CNC aluminum chamfered rim accent */}
      {isHP && (
        <mesh position={[0, h * 0.42, 0]}>
          <boxGeometry args={[w * 0.99, h * 0.22, d * 0.99]} />
          <meshStandardMaterial
            color="#e2e8f0"
            metalness={0.9}
            roughness={0.18}
            transparent={style.transparent}
            opacity={style.opacity}
          />
        </mesh>
      )}

      {/* Rubber feet on bottom chassis */}
      {isBase &&
        [
          [-w * 0.42, -d * 0.38],
          [w * 0.42, -d * 0.38],
          [-w * 0.42, d * 0.38],
          [w * 0.42, d * 0.38],
        ].map(([fx, fz], i) => (
          <mesh key={i} position={[fx, -h * 0.56, fz]}>
            <cylinderGeometry args={[0.7, 0.75, 0.18, 12]} />
            <meshStandardMaterial color="#090d16" roughness={0.95} />
          </mesh>
        ))}

      {/* Asus X550L quick-access service bay silhouette on base */}
      {isBase && isAsus && (
        <mesh position={[-w * 0.14, -h * 0.52, d * 0.16]}>
          <boxGeometry args={[16, 0.05, 12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} transparent={style.transparent} opacity={style.opacity} />
        </mesh>
      )}

      {/* Lenovo G450 side cooling grille */}
      {isBase && isLenovo && (
        <mesh position={[-w * 0.5, 0, -d * 0.18]}>
          <boxGeometry args={[0.25, h * 0.6, d * 0.28]} />
          <meshStandardMaterial color="#090d16" roughness={0.9} />
        </mesh>
      )}
    </group>
  );
}

export function PalmrestShape({
  component,
  notebookId,
  size,
  viewMode,
  style,
}: ShapeProps) {
  const [w, h, d] = size;
  const isHP = notebookId === 'hp-elitebook-x360-1030-g3';
  const hasKeyboard = component.name.toLowerCase().includes('teclado');
  const hasNumpad =
    notebookId === 'asus-x550l' || notebookId === 'dell-inspiron-5558';

  const finishColor =
    viewMode === 'normal'
      ? isHP
        ? '#cbd5e1'
        : '#334155'
      : style.color;

  return (
    <group>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial
          color={finishColor}
          emissive={style.emissive}
          emissiveIntensity={style.emissiveIntensity}
          metalness={isHP && viewMode === 'normal' ? 0.8 : 0.18}
          roughness={isHP && viewMode === 'normal' ? 0.26 : 0.68}
          transparent={style.transparent}
          opacity={style.opacity}
          depthWrite={style.depthWrite}
        />
      </mesh>

      {/* Recessed touchpad surface */}
      <mesh position={[0, h * 0.52, d * 0.27]}>
        <boxGeometry args={[w * 0.27, 0.04, d * 0.24]} />
        <meshStandardMaterial
          color={isHP ? '#94a3b8' : '#0f172a'}
          roughness={0.35}
          metalness={isHP ? 0.5 : 0.2}
          transparent={style.transparent}
          opacity={style.opacity}
        />
      </mesh>

      {hasKeyboard && (
        <group position={[0, 0, -d * 0.14]}>
          <KeyboardKeyMatrix
            width={w * 0.88}
            depth={d * 0.44}
            y={h * 0.54}
            hasNumpad={hasNumpad}
            opacity={style.opacity}
            transparent={style.transparent}
          />
        </group>
      )}
    </group>
  );
}
