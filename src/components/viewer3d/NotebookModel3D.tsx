'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { NotebookComponent, NotebookModel, ViewMode } from '@/types/notebook';
import { computeExplodedY, getSubsystemColor } from '@/lib/data';
import {
  BatteryShape,
  ChassisShape,
  CpuChipShape,
  DcJackShape,
  DisplayShape,
  FanShape,
  FlatCableShape,
  getComponentShapeType,
  HeatpipeShape,
  HingeShape,
  KeyboardShape,
  MotherboardShape,
  OddDriveShape,
  PalmrestShape,
  PowerBoardShape,
  RamShape,
  Ssd25Shape,
  SsdM2Shape,
  TouchpadShape,
  UsbCPortShape,
  type ShapeProps,
  type ShapeVisualStyle,
} from './shapes';

interface NotebookModel3DProps {
  notebook: NotebookModel;
  explodeFactor: number;
  viewMode: ViewMode;
  selectedComponentId: string | null;
  removedComponentIds?: string[];
  onSelectComponent: (id: string | null) => void;
}

function isOuterShell(c: NotebookComponent): boolean {
  const id = c.id.toLowerCase();
  const name = c.name.toLowerCase();
  if (c.layer === 0) return true;
  if (c.subsystem === 'structure' && !id.includes('hinge')) return true;
  if (
    id.includes('palmrest') ||
    name.includes('palmrest') ||
    name.includes('chassi superior') ||
    name.includes('moldura')
  ) {
    return true;
  }
  return false;
}

function useBoxEdges(size: [number, number, number]): THREE.EdgesGeometry {
  const [w, h, d] = size;
  const geometry = useMemo(() => {
    const box = new THREE.BoxGeometry(w, h, d);
    const edges = new THREE.EdgesGeometry(box, 15);
    box.dispose();
    return edges;
  }, [w, h, d]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  return geometry;
}

function computeVisualStyle(
  component: NotebookComponent,
  viewMode: ViewMode,
  isSelected: boolean,
  isHovered: boolean
): ShapeVisualStyle {
  const baseColor = getSubsystemColor(component.subsystem);
  const shell = isOuterShell(component);

  let color = baseColor;
  let emissive = '#000000';
  let emissiveIntensity = 0;
  let opacity = 1;
  let transparent = false;
  let depthWrite = true;
  let metalness = 0.25;
  let roughness = 0.55;
  let edgeColor = '#94a3b8';
  let edgeOpacity = 0.42;

  switch (component.subsystem) {
    case 'structure':
      color = '#334155';
      metalness = 0.4;
      roughness = 0.65;
      edgeColor = '#64748b';
      break;
    case 'logic':
      color = '#065f46';
      metalness = 0.2;
      roughness = 0.5;
      edgeColor = '#34d399';
      break;
    case 'thermal':
      color = '#9a3412';
      metalness = 0.72;
      roughness = 0.32;
      edgeColor = '#fb923c';
      break;
    case 'power':
      color = '#991b1b';
      metalness = 0.25;
      roughness = 0.48;
      edgeColor = '#f87171';
      break;
    case 'memory':
      color = '#1d4ed8';
      metalness = 0.3;
      roughness = 0.42;
      edgeColor = '#60a5fa';
      break;
    case 'storage':
      color = '#5b21b6';
      metalness = 0.45;
      roughness = 0.38;
      edgeColor = '#a78bfa';
      break;
    case 'interface':
      color = '#3f3f46';
      metalness = 0.15;
      roughness = 0.68;
      edgeColor = '#eab308';
      break;
    case 'flats':
      color = '#db2777';
      metalness = 0.18;
      roughness = 0.45;
      edgeColor = '#f9a8d4';
      break;
    case 'display':
      color = '#0f172a';
      metalness = 0.35;
      roughness = 0.25;
      edgeColor = '#22d3ee';
      break;
  }

  if (viewMode === 'xray') {
    if (shell || component.subsystem === 'display') {
      opacity = component.subsystem === 'display' ? 0.22 : 0.16;
      transparent = true;
      depthWrite = false;
      edgeColor = '#38bdf8';
      edgeOpacity = 0.35;
    } else {
      emissive = baseColor;
      emissiveIntensity = 0.18;
      edgeColor = '#e2e8f0';
      edgeOpacity = 0.75;
    }
  } else if (viewMode === 'risk') {
    if (component.riskLevel === 'critical') {
      color = '#b91c1c';
      emissive = '#ef4444';
      emissiveIntensity = 0.7;
      edgeColor = '#fca5a5';
      edgeOpacity = 0.95;
    } else if (component.riskLevel === 'high') {
      color = '#c2410c';
      emissive = '#f97316';
      emissiveIntensity = 0.42;
      edgeColor = '#fdba74';
      edgeOpacity = 0.85;
    } else if (component.riskLevel === 'medium') {
      color = '#854d0e';
      emissive = '#eab308';
      emissiveIntensity = 0.15;
      opacity = 0.78;
      transparent = true;
      edgeColor = '#fde047';
      edgeOpacity = 0.55;
    } else {
      color = '#1e293b';
      opacity = 0.24;
      transparent = true;
      depthWrite = false;
      edgeColor = '#475569';
      edgeOpacity = 0.35;
    }
  } else if (viewMode === 'testpoints') {
    if (shell) {
      opacity = 0.26;
      transparent = true;
      depthWrite = false;
      edgeColor = '#475569';
      edgeOpacity = 0.28;
    } else if (component.subsystem === 'display') {
      opacity = 0.35;
      transparent = true;
      depthWrite = false;
      edgeColor = '#0891b2';
      edgeOpacity = 0.3;
    } else {
      opacity = 0.92;
      edgeOpacity = 0.55;
    }
  }

  if (isHovered && !isSelected) {
    emissive = '#38bdf8';
    emissiveIntensity = Math.max(emissiveIntensity, 0.28);
    edgeColor = '#7dd3fc';
    edgeOpacity = 0.95;
    if (transparent && viewMode !== 'xray') {
      opacity = Math.min(1, opacity + 0.18);
    }
  }

  if (isSelected) {
    emissive = '#06b6d4';
    emissiveIntensity = Math.max(emissiveIntensity, 0.45);
    edgeColor = '#22d3ee';
    edgeOpacity = 1;
    if (transparent) {
      opacity = Math.min(1, Math.max(opacity, 0.52));
    }
  }

  return {
    color,
    emissive,
    emissiveIntensity,
    opacity,
    transparent,
    depthWrite,
    metalness,
    roughness,
    edgeColor,
    edgeOpacity,
  };
}

function applyFadeToGroup(group: THREE.Group, fadeFactor: number) {
  const isFading = fadeFactor < 0.995;
  group.traverse((child) => {
    const mesh = child as THREE.Mesh | THREE.LineSegments;
    const mat = mesh.material;
    if (!mat || Array.isArray(mat)) return;

    const m = mat as THREE.Material & {
      opacity: number;
      transparent: boolean;
      depthWrite: boolean;
      userData: {
        baseOpacity?: number;
        baseTransparent?: boolean;
        baseDepthWrite?: boolean;
      };
    };

    if (isFading) {
      if (m.userData.baseOpacity === undefined) {
        m.userData.baseOpacity = m.opacity;
        m.userData.baseTransparent = m.transparent;
        m.userData.baseDepthWrite = m.depthWrite;
      }
      m.transparent = true;
      m.depthWrite = false;
      m.opacity = (m.userData.baseOpacity ?? 1) * fadeFactor;
    } else if (m.userData.baseOpacity !== undefined) {
      m.opacity = m.userData.baseOpacity;
      m.transparent = m.userData.baseTransparent ?? false;
      m.depthWrite = m.userData.baseDepthWrite ?? true;
      delete m.userData.baseOpacity;
      delete m.userData.baseTransparent;
      delete m.userData.baseDepthWrite;
    }
  });
}

function renderComponentShape(
  shapeType: ReturnType<typeof getComponentShapeType>,
  props: ShapeProps
): React.ReactElement {
  switch (shapeType) {
    case 'fan':
      return <FanShape {...props} />;
    case 'heatpipe':
      return <HeatpipeShape {...props} />;
    case 'motherboard':
      return <MotherboardShape {...props} />;
    case 'ram':
      return <RamShape {...props} />;
    case 'flat_cable':
      return <FlatCableShape {...props} />;
    case 'keyboard':
      return <KeyboardShape {...props} />;
    case 'palmrest':
      return <PalmrestShape {...props} />;
    case 'battery':
      return <BatteryShape {...props} />;
    case 'ssd_25':
      return <Ssd25Shape {...props} />;
    case 'ssd_m2':
      return <SsdM2Shape {...props} />;
    case 'odd_drive':
      return <OddDriveShape {...props} />;
    case 'dc_jack':
      return <DcJackShape {...props} />;
    case 'usbc_port':
      return <UsbCPortShape {...props} />;
    case 'power_board':
      return <PowerBoardShape {...props} />;
    case 'hinge':
      return <HingeShape {...props} />;
    case 'display':
      return <DisplayShape {...props} />;
    case 'touchpad':
      return <TouchpadShape {...props} />;
    case 'other':
      return <CpuChipShape {...props} />;
    case 'chassis':
    default:
      return <ChassisShape {...props} />;
  }
}

interface ComponentNodeProps {
  notebookId: string;
  component: NotebookComponent;
  explodeFactor: number;
  viewMode: ViewMode;
  isSelected: boolean;
  isRemoved: boolean;
  onSelect: (id: string) => void;
}

function ComponentNode({
  notebookId,
  component,
  explodeFactor,
  viewMode,
  isSelected,
  isRemoved,
  onSelect,
}: ComponentNodeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const pulseMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const removalProgressRef = useRef(isRemoved ? 1 : 0);
  const currentExplodedYRef = useRef(
    computeExplodedY(component.position[1], component.layer, explodeFactor)
  );
  const [hovered, setHovered] = useState(false);

  const shapeType = useMemo(() => getComponentShapeType(component), [component]);
  const edgeGeo = useBoxEdges(component.size);
  const initialY = useMemo(
    () => computeExplodedY(component.position[1], component.layer, explodeFactor),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [component.id]
  );

  const style = computeVisualStyle(
    component,
    viewMode,
    isSelected,
    hovered && !isRemoved
  );

  useEffect(() => {
    if (isRemoved && hovered) {
      setHovered(false);
      document.body.style.cursor = 'auto';
    }
  }, [isRemoved, hovered]);

  useEffect(() => {
    return () => {
      if (hovered) {
        document.body.style.cursor = 'auto';
      }
    };
  }, [hovered]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (group) {
      const targetExplodedY = computeExplodedY(
        component.position[1],
        component.layer,
        explodeFactor
      );
      const explodeT = Math.min(1, delta * 9);
      currentExplodedYRef.current = THREE.MathUtils.lerp(
        currentExplodedYRef.current,
        targetExplodedY,
        explodeT
      );

      const targetRemoval = isRemoved ? 1 : 0;
      const prevRemoval = removalProgressRef.current;
      const removeT = Math.min(1, delta * 5.5);
      const nextRemoval =
        Math.abs(targetRemoval - prevRemoval) < 0.002
          ? targetRemoval
          : THREE.MathUtils.lerp(prevRemoval, targetRemoval, removeT);
      removalProgressRef.current = nextRemoval;

      let offsetX = 0;
      let offsetY = 0;
      let rotX = 0;
      let rotZ = 0;

      if (component.layer === 0) {
        offsetY = -9.5 * nextRemoval;
        rotX = 0.08 * nextRemoval;
      } else if (shapeType === 'odd_drive') {
        const dir = component.position[0] >= 0 ? 1 : -1;
        offsetX = dir * 16 * nextRemoval;
        offsetY = 0.8 * nextRemoval;
        rotZ = -dir * 0.06 * nextRemoval;
      } else {
        offsetY = 10.5 * nextRemoval;
        rotZ = 0.12 * nextRemoval;
        rotX = -0.06 * nextRemoval;
      }

      group.position.set(
        component.position[0] + offsetX,
        currentExplodedYRef.current + offsetY,
        component.position[2]
      );
      group.rotation.set(rotX, 0, rotZ);

      const isVisible = nextRemoval < 0.99;
      group.visible = isVisible;

      if (isVisible) {
        const fade = Math.max(0, Math.min(1, 1 - nextRemoval));
        if (Math.abs(nextRemoval - prevRemoval) > 0.0005 || nextRemoval > 0.002) {
          applyFadeToGroup(group, fade);
        } else if (prevRemoval > 0.002 && nextRemoval <= 0.002) {
          applyFadeToGroup(group, 1);
        }
      }
    }

    if (pulseMatRef.current) {
      if (
        viewMode === 'risk' &&
        (component.riskLevel === 'critical' || component.riskLevel === 'high')
      ) {
        const speed = component.riskLevel === 'critical' ? 5.2 : 3.1;
        const wave = 0.5 + 0.5 * Math.sin(state.clock.elapsedTime * speed);
        const minI = component.riskLevel === 'critical' ? 0.35 : 0.2;
        const maxI = component.riskLevel === 'critical' ? 1.15 : 0.65;
        pulseMatRef.current.emissiveIntensity =
          minI + wave * (maxI - minI) + (isSelected ? 0.25 : 0);
      } else {
        pulseMatRef.current.emissiveIntensity = style.emissiveIntensity;
      }
    }
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    if (isRemoved || removalProgressRef.current > 0.5) return;
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(false);
    document.body.style.cursor = 'auto';
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (isRemoved || removalProgressRef.current > 0.5) return;
    e.stopPropagation();
    onSelect(component.id);
  };

  const mainMaterial = (
    <meshStandardMaterial
      ref={pulseMatRef}
      color={style.color}
      emissive={style.emissive}
      emissiveIntensity={style.emissiveIntensity}
      metalness={style.metalness}
      roughness={style.roughness}
      transparent={style.transparent}
      opacity={style.opacity}
      depthWrite={style.depthWrite}
    />
  );

  return (
    <group
      ref={groupRef}
      name={component.id}
      position={[component.position[0], initialY, component.position[2]]}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {renderComponentShape(shapeType, {
        component,
        notebookId,
        size: component.size,
        mainMaterial,
        viewMode,
        style,
      })}

      {/* Crisp CAD / Blueprint wireframe overlay */}
      <lineSegments geometry={edgeGeo} renderOrder={2}>
        <lineBasicMaterial
          color={style.edgeColor}
          transparent
          opacity={style.edgeOpacity}
          depthWrite={false}
        />
      </lineSegments>
    </group>
  );
}

export function NotebookModel3D({
  notebook,
  explodeFactor,
  viewMode,
  selectedComponentId,
  removedComponentIds = [],
  onSelectComponent,
}: NotebookModel3DProps) {
  const removedSet = useMemo(
    () => new Set(removedComponentIds),
    [removedComponentIds]
  );

  return (
    <group name={`notebook-${notebook.id}`}>
      {notebook.components.map((component) => (
        <ComponentNode
          key={component.id}
          notebookId={notebook.id}
          component={component}
          explodeFactor={explodeFactor}
          viewMode={viewMode}
          isSelected={selectedComponentId === component.id}
          isRemoved={removedSet.has(component.id)}
          onSelect={onSelectComponent}
        />
      ))}
    </group>
  );
}
