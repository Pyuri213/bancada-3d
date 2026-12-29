'use client';

import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { ShapeProps } from './types';

export function FlatCableShape({
  component,
  notebookId,
  size,
  viewMode,
  style,
}: ShapeProps) {
  const [w, h, d] = size;
  const isLongX = w >= d;
  const isAsusPowerFlat =
    notebookId === 'asus-x550l' && component.id.includes('power-flat');

  const ribbonColor =
    viewMode === 'normal'
      ? isAsusPowerFlat
        ? '#f472b6'
        : '#f8fafc'
      : style.color;

  // Subtle curved/folded ribbon arch
  const archGeo = useMemo(() => {
    const length = isLongX ? w : d;
    const width = isLongX ? d : w;
    const thickness = Math.max(h, 0.06);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-length / 2, 0, 0),
      new THREE.Vector3(-length * 0.2, 0.14, 0),
      new THREE.Vector3(length * 0.2, 0.14, 0),
      new THREE.Vector3(length / 2, 0, 0),
    ]);
    const shape = new THREE.Shape();
    shape.moveTo(-thickness / 2, -width / 2);
    shape.lineTo(thickness / 2, -width / 2);
    shape.lineTo(thickness / 2, width / 2);
    shape.lineTo(-thickness / 2, width / 2);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      steps: 16,
      bevelEnabled: false,
      extrudePath: curve,
    });
    if (!isLongX) {
      geo.rotateY(Math.PI / 2);
    }
    return geo;
  }, [w, h, d, isLongX]);

  useEffect(() => {
    return () => {
      archGeo.dispose();
    };
  }, [archGeo]);

  const tabW = isLongX ? 0.52 : w * 1.02;
  const tabD = isLongX ? d * 1.02 : 0.52;
  const tabOffset = isLongX ? w / 2 - 0.22 : d / 2 - 0.22;

  return (
    <group>
      <mesh geometry={archGeo} castShadow>
        <meshStandardMaterial
          color={ribbonColor}
          emissive={style.emissive}
          emissiveIntensity={style.emissiveIntensity}
          metalness={0.12}
          roughness={0.42}
          transparent={style.transparent}
          opacity={style.opacity}
          depthWrite={style.depthWrite}
        />
      </mesh>
      {/* Blue / silver ZIF stiffener tabs on both ends */}
      <mesh position={isLongX ? [-tabOffset, 0.04, 0] : [0, 0.04, -tabOffset]}>
        <boxGeometry args={[tabW, Math.max(h, 0.09) + 0.05, tabD]} />
        <meshStandardMaterial color="#2563eb" metalness={0.3} roughness={0.4} />
      </mesh>
      <mesh position={isLongX ? [tabOffset, 0.04, 0] : [0, 0.04, tabOffset]}>
        <boxGeometry args={[tabW, Math.max(h, 0.09) + 0.05, tabD]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.28} />
      </mesh>
    </group>
  );
}
