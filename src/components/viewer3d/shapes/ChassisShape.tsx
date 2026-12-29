'use client';

import React, { useEffect, useMemo } from 'react';
import { getBrushedAluminumTexture } from '../textures/pcbTextures';
import { createRoundedBoxGeometry } from './geometryHelpers';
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

  const bodyGeo = useMemo(
    () =>
      createRoundedBoxGeometry(
        w,
        h,
        d,
        isHP ? 0.9 : isLenovo ? 0.45 : 0.65,
        Math.min(0.08, h * 0.25)
      ),
    [w, h, d, isHP, isLenovo]
  );

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
    };
  }, [bodyGeo]);

  const brushedMap = useMemo(
    () => (isHP && viewMode === 'normal' ? getBrushedAluminumTexture() : null),
    [isHP, viewMode]
  );

  const finishColor =
    viewMode === 'normal'
      ? isHP
        ? '#cbd5e1'
        : isLenovo
          ? '#1e293b'
          : '#273244'
      : style.color;

  const metalness = isHP && viewMode === 'normal' ? 0.88 : 0.14;
  const roughness = isHP && viewMode === 'normal' ? 0.24 : 0.72;

  return (
    <group>
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={brushedMap}
          color={brushedMap ? '#ffffff' : finishColor}
          emissive={style.emissive}
          emissiveIntensity={style.emissiveIntensity}
          metalness={metalness}
          roughness={roughness}
          clearcoat={isHP && viewMode === 'normal' ? 0.35 : 0.05}
          clearcoatRoughness={0.28}
          transparent={style.transparent}
          opacity={style.opacity}
          depthWrite={style.depthWrite}
        />
      </mesh>

      {/* Side port accents */}
      {isBase && (
        <group>
          {[-0.24, -0.08, 0.12].map((oz, i) => (
            <mesh key={i} position={[-w / 2 - 0.02, 0, d * oz]}>
              <boxGeometry args={[0.08, Math.min(h * 0.5, 0.32), isHP ? 0.85 : 1.1]} />
              <meshStandardMaterial color="#090d16" roughness={0.65} />
            </mesh>
          ))}
          {isHP &&
            [-0.22, -0.06].map((oz, i) => (
              <mesh key={i} position={[w / 2 + 0.02, 0, d * oz]}>
                <boxGeometry args={[0.08, Math.min(h * 0.45, 0.24), 0.8]} />
                <meshStandardMaterial color="#090d16" roughness={0.6} />
              </mesh>
            ))}
        </group>
      )}

      {/* Rubber feet */}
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

      {/* Asus X550L service bay recess silhouette */}
      {isBase && isAsus && (
        <mesh position={[-w * 0.14, -h * 0.52, d * 0.16]}>
          <boxGeometry args={[16, 0.05, 12]} />
          <meshStandardMaterial
            color="#0f172a"
            roughness={0.8}
            transparent={style.transparent}
            opacity={style.opacity}
          />
        </mesh>
      )}

      {/* Bottom vent grille */}
      {isBase && (
        <mesh position={[-w * 0.18, -h * 0.52, -d * 0.22]}>
          <boxGeometry args={[w * 0.32, 0.04, d * 0.16]} />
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
  const isAsus = notebookId === 'asus-x550l';
  const hasKeyboard = component.name.toLowerCase().includes('teclado');
  const hasNumpad =
    notebookId === 'asus-x550l' || notebookId === 'dell-inspiron-5558';

  const deckGeo = useMemo(
    () =>
      createRoundedBoxGeometry(
        w,
        h,
        d,
        isHP ? 0.85 : 0.6,
        Math.min(0.06, h * 0.22)
      ),
    [w, h, d, isHP]
  );

  useEffect(() => {
    return () => {
      deckGeo.dispose();
    };
  }, [deckGeo]);

  const brushedMap = useMemo(
    () => ((isHP || isAsus) && viewMode === 'normal' ? getBrushedAluminumTexture() : null),
    [isHP, isAsus, viewMode]
  );

  const finishColor =
    viewMode === 'normal'
      ? isHP
        ? '#cbd5e1'
        : isAsus
          ? '#b8c2cc'
          : '#334155'
      : style.color;

  return (
    <group>
      <mesh geometry={deckGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={brushedMap}
          color={brushedMap ? (isAsus ? '#c6cfd9' : '#ffffff') : finishColor}
          emissive={style.emissive}
          emissiveIntensity={style.emissiveIntensity}
          metalness={isHP && viewMode === 'normal' ? 0.86 : isAsus && viewMode === 'normal' ? 0.42 : 0.16}
          roughness={isHP && viewMode === 'normal' ? 0.26 : isAsus && viewMode === 'normal' ? 0.38 : 0.68}
          clearcoat={isHP && viewMode === 'normal' ? 0.3 : isAsus && viewMode === 'normal' ? 0.18 : 0.04}
          transparent={style.transparent}
          opacity={style.opacity}
          depthWrite={style.depthWrite}
        />
      </mesh>

      {/* Recessed glass/mylar touchpad (Asus X550L flush silver shifted slightly left of center) */}
      <mesh position={[isAsus ? -w * 0.08 : 0, h * 0.52, d * 0.27]}>
        <boxGeometry args={[w * 0.27, 0.04, d * 0.24]} />
        <meshPhysicalMaterial
          color={isHP ? '#94a3b8' : isAsus ? '#9aa5b1' : '#0f172a'}
          roughness={isHP ? 0.18 : isAsus ? 0.34 : 0.38}
          metalness={isHP ? 0.45 : isAsus ? 0.38 : 0.18}
          clearcoat={isHP ? 0.7 : 0.2}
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
