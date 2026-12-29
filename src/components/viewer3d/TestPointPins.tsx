'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { NotebookModel, TestPoint, ViewMode } from '@/types/notebook';
import { computeStaggeredExplodedYLocal } from './shapes';

interface TestPointPinsProps {
  notebook: NotebookModel;
  explodeFactor: number;
  viewMode: ViewMode;
  selectedComponentId: string | null;
  selectedTestPointId: string | null;
  removedComponentIds?: string[];
  experienceMode?: 'guided' | 'technical';
  onSelectTestPoint: (id: string | null) => void;
}

interface PinItemProps {
  testPoint: TestPoint;
  layer: number;
  explodeFactor: number;
  isSelected: boolean;
  isEmphasized: boolean;
  onSelect: (id: string) => void;
}

function PinItem({
  testPoint,
  layer,
  explodeFactor,
  isSelected,
  isEmphasized,
  onSelect,
}: PinItemProps) {
  const groupRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const initialY = useMemo(
    () => computeStaggeredExplodedYLocal(testPoint.position[1], layer, explodeFactor),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [testPoint.id, layer]
  );

  useFrame((state, delta) => {
    if (groupRef.current) {
      const targetY = computeStaggeredExplodedYLocal(
        testPoint.position[1],
        layer,
        explodeFactor
      );
      const t = Math.min(1, delta * 9);
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        targetY,
        t
      );
    }

    const time = state.clock.elapsedTime;
    const pulse = 0.5 + 0.5 * Math.sin(time * (isSelected ? 5.5 : 3.2));

    if (headRef.current) {
      const baseScale = isSelected ? 1.25 : isEmphasized ? 1.05 : 0.88;
      headRef.current.scale.setScalar(baseScale + pulse * (isSelected ? 0.22 : 0.08));
    }

    if (ringRef.current) {
      const s = 0.85 + pulse * (isSelected ? 0.75 : 0.35);
      ringRef.current.scale.set(s, s, 1);
    }
  });

  const pinColor = isSelected ? '#10b981' : isEmphasized ? '#06b6d4' : '#38bdf8';
  const stemHeight = isSelected ? 2.4 : isEmphasized ? 2.0 : 1.5;

  return (
    <group
      ref={groupRef}
      name={`testpoint-${testPoint.id}`}
      position={[testPoint.position[0], initialY, testPoint.position[2]]}
    >
      {/* Glowing contact ring resting on component */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <ringGeometry args={[0.24, 0.42, 24]} />
        <meshBasicMaterial
          color={pinColor}
          transparent
          opacity={isSelected ? 0.95 : 0.6}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Contact dot */}
      <mesh position={[0, 0.05, 0]}>
        <sphereGeometry args={[0.18, 12, 12]} />
        <meshStandardMaterial
          color={pinColor}
          emissive={pinColor}
          emissiveIntensity={1.2}
        />
      </mesh>

      {/* Vertical pin stem */}
      <mesh position={[0, stemHeight / 2, 0]}>
        <cylinderGeometry args={[0.06, 0.08, stemHeight, 8]} />
        <meshStandardMaterial
          color={pinColor}
          emissive={pinColor}
          emissiveIntensity={isSelected ? 1.3 : 0.7}
          transparent
          opacity={0.92}
        />
      </mesh>

      {/* Head sphere */}
      <mesh
        ref={headRef}
        position={[0, stemHeight, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(testPoint.id);
        }}
      >
        <sphereGeometry args={[0.34, 16, 16]} />
        <meshStandardMaterial
          color={isSelected ? '#34d399' : '#e0f2fe'}
          emissive={pinColor}
          emissiveIntensity={isSelected ? 1.8 : 1.0}
          metalness={0.2}
          roughness={0.2}
        />
      </mesh>

      {/* Technical HTML pill badge */}
      <Html
        position={[0, stemHeight + 0.95, 0]}
        center
        distanceFactor={42}
        zIndexRange={[15, 0]}
        style={{ pointerEvents: 'auto' }}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(testPoint.id);
          }}
          title={`${testPoint.id} — ${testPoint.name}`}
          className={`group flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[11px] font-bold tracking-wide shadow-lg transition-all whitespace-nowrap cursor-pointer ${
            isSelected
              ? 'border-emerald-300 bg-emerald-500/95 text-slate-950 scale-110 shadow-emerald-500/40'
              : 'border-cyan-400/80 bg-slate-950/90 text-cyan-200 hover:border-cyan-300 hover:bg-cyan-500 hover:text-slate-950 shadow-cyan-500/20'
          }`}
        >
          <span
            className={`inline-block h-1.5 w-1.5 rounded-full ${
              isSelected ? 'bg-slate-950 animate-ping' : 'bg-cyan-400'
            }`}
          />
          {testPoint.id}
        </button>
      </Html>
    </group>
  );
}

export function TestPointPins({
  notebook,
  explodeFactor,
  viewMode,
  selectedComponentId,
  selectedTestPointId,
  removedComponentIds = [],
  experienceMode = 'guided',
  onSelectTestPoint,
}: TestPointPinsProps) {
  const removedSet = useMemo(
    () => new Set(removedComponentIds),
    [removedComponentIds]
  );

  const componentLayerMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of notebook.components) {
      map.set(c.id, c.layer);
    }
    return map;
  }, [notebook.components]);

  const shouldRenderPins =
    experienceMode === 'technical' || viewMode === 'testpoints';

  const visibleTestPoints = useMemo(() => {
    if (!shouldRenderPins) return [];
    const installedPoints = notebook.testPoints.filter(
      (tp) => !removedSet.has(tp.componentId)
    );
    if (viewMode === 'testpoints') return installedPoints;
    return installedPoints.filter(
      (tp) =>
        tp.id === selectedTestPointId || tp.componentId === selectedComponentId
    );
  }, [
    shouldRenderPins,
    notebook.testPoints,
    removedSet,
    viewMode,
    selectedTestPointId,
    selectedComponentId,
  ]);

  if (visibleTestPoints.length === 0) return null;

  return (
    <group name={`testpoints-${notebook.id}`}>
      {visibleTestPoints.map((tp) => {
        const layer = componentLayerMap.get(tp.componentId) ?? 2;
        const isSelected = tp.id === selectedTestPointId;
        const isEmphasized =
          viewMode === 'testpoints' || tp.componentId === selectedComponentId;
        return (
          <PinItem
            key={tp.id}
            testPoint={tp}
            layer={layer}
            explodeFactor={explodeFactor}
            isSelected={isSelected}
            isEmphasized={isEmphasized}
            onSelect={(id) => onSelectTestPoint(id)}
          />
        );
      })}
    </group>
  );
}
