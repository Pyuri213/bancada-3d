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
  const isAsus = notebookId === 'asus-x550l';
  const isAsusPowerFlat = isAsus && component.id === 'x550l-power-flat';
  const isAsusLcdFlat = isAsus && component.id === 'x550l-lcd-flat';

  const ribbonColor =
    viewMode === 'normal'
      ? isAsusPowerFlat
        ? '#f8fafc'
        : isAsusLcdFlat
          ? '#111827'
          : '#f8fafc'
      : style.color;

  // Dedicated collision-free CatmullRomCurve3 routing for Asus X550L flats
  const archGeo = useMemo(() => {
    if (isAsusPowerFlat) {
      // Pink/white 6-pin FFC ribbon curving smoothly with 90° bend clearing the cooler
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-w * 0.45, 0.22, -d * 1.4),
        new THREE.Vector3(-w * 0.22, 0.28, -d * 0.35),
        new THREE.Vector3(w * 0.05, 0.12, d * 1.2),
        new THREE.Vector3(w * 0.46, 0.02, d * 1.8),
      ]);
      const shape = new THREE.Shape();
      const thickness = Math.max(h, 0.06);
      const width = Math.max(d, 0.35);
      shape.moveTo(-thickness / 2, -width / 2);
      shape.lineTo(thickness / 2, -width / 2);
      shape.lineTo(thickness / 2, width / 2);
      shape.lineTo(-thickness / 2, width / 2);
      shape.closePath();
      return new THREE.ExtrudeGeometry(shape, {
        steps: 22,
        bevelEnabled: false,
        extrudePath: curve,
      });
    }

    if (isAsusLcdFlat) {
      // Black acetate-wrapped 30/40-pin display cable routing around left hinge gap
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.05, d * 0.48),
        new THREE.Vector3(-0.35, 0.26, d * 0.18),
        new THREE.Vector3(-0.48, 0.42, -d * 0.18),
        new THREE.Vector3(0, 0.65, -d * 0.48),
      ]);
      return new THREE.TubeGeometry(curve, 22, Math.max(0.22, Math.min(w, h) * 0.65), 10, false);
    }

    // Default subtle curved/folded ribbon arch (Dell, Lenovo, HP unchanged)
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
  }, [w, h, d, isLongX, isAsusPowerFlat, isAsusLcdFlat]);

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
          metalness={isAsusLcdFlat ? 0.12 : 0.12}
          roughness={isAsusLcdFlat ? 0.78 : 0.42}
          transparent={style.transparent}
          opacity={style.opacity}
          depthWrite={style.depthWrite}
        />
      </mesh>
      {/* Blue / silver ZIF stiffener tabs on both ends */}
      {isAsusPowerFlat ? (
        <>
          <mesh position={[-w * 0.45, 0.22, -d * 1.4]}>
            <boxGeometry args={[0.55, 0.12, Math.max(d, 0.42)]} />
            <meshStandardMaterial color="#2563eb" metalness={0.3} roughness={0.4} />
          </mesh>
          <mesh position={[w * 0.46, 0.02, d * 1.8]}>
            <boxGeometry args={[0.55, 0.12, Math.max(d, 0.42)]} />
            <meshStandardMaterial color="#2563eb" metalness={0.3} roughness={0.4} />
          </mesh>
        </>
      ) : isAsusLcdFlat ? (
        <>
          <mesh position={[0, 0.05, d * 0.48]}>
            <boxGeometry args={[w * 1.05, 0.26, 0.72]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.26} />
          </mesh>
          <mesh position={[0, 0.65, -d * 0.48]}>
            <boxGeometry args={[w * 1.05, 0.26, 0.72]} />
            <meshStandardMaterial color="#2563eb" metalness={0.35} roughness={0.4} />
          </mesh>
        </>
      ) : (
        <>
          <mesh position={isLongX ? [-tabOffset, 0.04, 0] : [0, 0.04, -tabOffset]}>
            <boxGeometry args={[tabW, Math.max(h, 0.09) + 0.05, tabD]} />
            <meshStandardMaterial color="#2563eb" metalness={0.3} roughness={0.4} />
          </mesh>
          <mesh position={isLongX ? [tabOffset, 0.04, 0] : [0, 0.04, tabOffset]}>
            <boxGeometry args={[tabW, Math.max(h, 0.09) + 0.05, tabD]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.28} />
          </mesh>
        </>
      )}
    </group>
  );
}
