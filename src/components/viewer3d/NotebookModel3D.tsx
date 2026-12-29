'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { NotebookComponent, NotebookModel, ViewMode } from '@/types/notebook';
import { getSubsystemColor } from '@/lib/data';
import { HybridModelLoader } from './HybridModelLoader';
import {
  BatteryShape,
  ChassisShape,
  computeStaggeredExplodedYLocal,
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
  experienceMode?: 'guided' | 'technical';
  studioTheme?: 'dark' | 'light';
  lidAngleDeg?: number;
  fanSpinEnabled?: boolean;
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

function darkenAndDesaturate(hex: string, factor: number, darkBg: boolean): string {
  const c = new THREE.Color(hex);
  const neutral = new THREE.Color(darkBg ? '#1e293b' : '#94a3b8');
  c.lerp(neutral, factor);
  return `#${c.getHexString()}`;
}

function computeVisualStyle(
  component: NotebookComponent,
  viewMode: ViewMode,
  isSelected: boolean,
  isHovered: boolean,
  isDimmed: boolean,
  experienceMode: 'guided' | 'technical',
  studioTheme: 'dark' | 'light'
): ShapeVisualStyle {
  const baseColor = getSubsystemColor(component.subsystem);
  const shell = isOuterShell(component);
  const darkBg = studioTheme === 'dark';

  let color = baseColor;
  let emissive = '#000000';
  let emissiveIntensity = 0;
  let opacity = 1;
  let transparent = false;
  let depthWrite = true;
  let metalness = 0.25;
  let roughness = 0.55;
  let edgeColor = darkBg ? '#94a3b8' : '#334155';
  let edgeOpacity = experienceMode === 'technical' ? 0.42 : 0;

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

  // Opaque darken + desaturate dimming (no Z-fighting transparent soup on internal parts!)
  if (isDimmed && viewMode === 'normal') {
    color = darkenAndDesaturate(color, 0.72, darkBg);
    emissive = '#000000';
    emissiveIntensity = 0;
    edgeOpacity = experienceMode === 'technical' ? 0.16 : 0;
  }

  if (viewMode === 'xray') {
    if (shell || component.subsystem === 'display') {
      opacity = component.subsystem === 'display' ? 0.2 : 0.14;
      transparent = true;
      depthWrite = false;
      edgeColor = '#38bdf8';
      edgeOpacity = 0.32;
    } else {
      emissive = baseColor;
      emissiveIntensity = 0.16;
      edgeColor = '#e2e8f0';
      edgeOpacity = experienceMode === 'technical' ? 0.7 : 0.25;
    }
  } else if (viewMode === 'risk') {
    if (component.riskLevel === 'critical') {
      color = '#b91c1c';
      emissive = '#ef4444';
      emissiveIntensity = 0.7;
      edgeColor = '#fca5a5';
      edgeOpacity = 0.92;
    } else if (component.riskLevel === 'high') {
      color = '#c2410c';
      emissive = '#f97316';
      emissiveIntensity = 0.42;
      edgeColor = '#fdba74';
      edgeOpacity = 0.82;
    } else if (component.riskLevel === 'medium') {
      color = '#854d0e';
      emissive = '#eab308';
      emissiveIntensity = 0.15;
      edgeColor = '#fde047';
      edgeOpacity = 0.5;
    } else {
      // Low risk kept opaque & darkened (except outer shells) to prevent Z-fighting
      color = darkenAndDesaturate('#334155', 0.6, darkBg);
      if (shell) {
        opacity = 0.28;
        transparent = true;
        depthWrite = false;
      }
      edgeColor = '#475569';
      edgeOpacity = 0.28;
    }
  } else if (viewMode === 'testpoints') {
    if (shell) {
      opacity = 0.24;
      transparent = true;
      depthWrite = false;
      edgeColor = '#475569';
      edgeOpacity = 0.26;
    } else if (component.subsystem === 'display') {
      opacity = 0.32;
      transparent = true;
      depthWrite = false;
      edgeColor = '#0891b2';
      edgeOpacity = 0.28;
    } else {
      edgeOpacity = 0.52;
    }
  }

  if (isHovered && !isSelected) {
    emissive = '#38bdf8';
    emissiveIntensity = Math.max(emissiveIntensity, 0.26);
    edgeColor = '#7dd3fc';
    edgeOpacity = 0.85;
  }

  if (isSelected) {
    emissive = '#06b6d4';
    emissiveIntensity = Math.max(emissiveIntensity, 0.42);
    edgeColor = '#22d3ee';
    edgeOpacity = 1;
    if (transparent) {
      opacity = Math.min(1, Math.max(opacity, 0.6));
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
  isDimmed: boolean;
  isRemoved: boolean;
  experienceMode: 'guided' | 'technical';
  studioTheme: 'dark' | 'light';
  fanSpinEnabled: boolean;
  isArticulatedLidChild?: boolean;
  onSelect: (id: string) => void;
}

function ComponentNode({
  notebookId,
  component,
  explodeFactor,
  viewMode,
  isSelected,
  isDimmed,
  isRemoved,
  experienceMode,
  studioTheme,
  fanSpinEnabled,
  isArticulatedLidChild = false,
  onSelect,
}: ComponentNodeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const pulseMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const removalProgressRef = useRef(isRemoved ? 1 : 0);
  const currentExplodedYRef = useRef(
    computeStaggeredExplodedYLocal(component.position[1], component.layer, explodeFactor)
  );
  const [hovered, setHovered] = useState(false);

  const shapeType = useMemo(() => getComponentShapeType(component), [component]);
  const edgeGeo = useBoxEdges(component.size);
  const initialY = useMemo(
    () =>
      isArticulatedLidChild
        ? 0
        : computeStaggeredExplodedYLocal(
            component.position[1],
            component.layer,
            explodeFactor
          ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [component.id, isArticulatedLidChild]
  );

  const style = computeVisualStyle(
    component,
    viewMode,
    isSelected,
    hovered && !isRemoved,
    isDimmed,
    experienceMode,
    studioTheme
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
      const targetRemoval = isRemoved ? 1 : 0;
      const prevRemoval = removalProgressRef.current;
      const removeT = Math.min(1, delta * 5.5);
      const nextRemoval =
        Math.abs(targetRemoval - prevRemoval) < 0.002
          ? targetRemoval
          : THREE.MathUtils.lerp(prevRemoval, targetRemoval, removeT);
      removalProgressRef.current = nextRemoval;

      if (isArticulatedLidChild) {
        // Inside lid pivot: hinge stays at origin, display extends along +Z from hinge when closed
        const [, h] = component.size;
        const offsetY = 10 * nextRemoval;
        group.position.set(0, offsetY, h / 2);
        group.rotation.set(Math.PI / 2, 0, 0);
      } else {
        const targetExplodedY = computeStaggeredExplodedYLocal(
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
      }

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

  const proceduralContent = renderComponentShape(shapeType, {
    component,
    notebookId,
    size: component.size,
    mainMaterial,
    viewMode,
    style,
    fanSpinEnabled,
    experienceMode,
    studioTheme,
    isDimmed,
  });

  const modelUrl = (component as { modelUrl?: string }).modelUrl;
  const rotationOffset = (
    component as { rotationOffset?: [number, number, number] }
  ).rotationOffset;

  return (
    <group
      ref={groupRef}
      name={component.id}
      position={
        isArticulatedLidChild
          ? [0, 0, component.size[1] / 2]
          : [component.position[0], initialY, component.position[2]]
      }
      rotation={isArticulatedLidChild ? [Math.PI / 2, 0, 0] : [0, 0, 0]}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      <HybridModelLoader
        modelUrl={modelUrl}
        targetSize={component.size}
        rotationOffset={rotationOffset}
        fallback={proceduralContent}
      />

      {/* Crisp CAD edges: prominent in technical mode, subtle hover/selection only in guided mode */}
      {style.edgeOpacity > 0.01 && (
        <lineSegments geometry={edgeGeo} renderOrder={2}>
          <lineBasicMaterial
            color={style.edgeColor}
            transparent
            opacity={style.edgeOpacity}
            depthWrite={false}
          />
        </lineSegments>
      )}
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
  experienceMode = 'guided',
  studioTheme = 'dark',
  lidAngleDeg = 108,
  fanSpinEnabled = true,
}: NotebookModel3DProps) {
  const lidPivotRef = useRef<THREE.Group>(null);
  const currentAngleRef = useRef(lidAngleDeg);
  const currentHingeYRef = useRef(
    computeStaggeredExplodedYLocal(
      notebook.dimensionsCm.height * 0.96,
      4,
      explodeFactor
    )
  );

  const removedSet = useMemo(
    () => new Set(removedComponentIds),
    [removedComponentIds]
  );

  const { baseComponents, displayComponents } = useMemo(() => {
    const base: NotebookComponent[] = [];
    const display: NotebookComponent[] = [];
    for (const c of notebook.components) {
      if (getComponentShapeType(c) === 'display' && c.layer === 4) {
        display.push(c);
      } else {
        base.push(c);
      }
    }
    return { baseComponents: base, displayComponents: display };
  }, [notebook.components]);

  const hingeZ = -notebook.dimensionsCm.depth / 2 + 0.55;
  const hingeBaseY = notebook.dimensionsCm.height * 0.96;

  useFrame((_, delta) => {
    const pivot = lidPivotRef.current;
    if (!pivot) return;

    const targetAngle = Math.max(
      0,
      Math.min(notebook.hingeMaxAngleDeg ?? 135, lidAngleDeg)
    );
    const tAngle = Math.min(1, delta * 8);
    currentAngleRef.current = THREE.MathUtils.lerp(
      currentAngleRef.current,
      targetAngle,
      tAngle
    );

    const targetHingeY = computeStaggeredExplodedYLocal(
      hingeBaseY,
      4,
      explodeFactor
    );
    const tY = Math.min(1, delta * 9);
    currentHingeYRef.current = THREE.MathUtils.lerp(
      currentHingeYRef.current,
      targetHingeY,
      tY
    );

    // Slight downward shift past 180 deg so 360 deg tablet fold clears the chassis cleanly
    const tabletDrop =
      currentAngleRef.current > 180
        ? -Math.sin(
            THREE.MathUtils.degToRad((currentAngleRef.current - 180) * 0.5)
          ) *
          (notebook.dimensionsCm.height * 0.9)
        : 0;

    pivot.position.set(0, currentHingeYRef.current + tabletDrop, hingeZ);
    pivot.rotation.x = -THREE.MathUtils.degToRad(currentAngleRef.current);
  });

  const hasSelection = Boolean(selectedComponentId);

  return (
    <group name={`notebook-${notebook.id}`}>
      {baseComponents.map((component) => {
        const isSelected = selectedComponentId === component.id;
        return (
          <ComponentNode
            key={component.id}
            notebookId={notebook.id}
            component={component}
            explodeFactor={explodeFactor}
            viewMode={viewMode}
            isSelected={isSelected}
            isDimmed={hasSelection && !isSelected}
            isRemoved={removedSet.has(component.id)}
            experienceMode={experienceMode}
            studioTheme={studioTheme}
            fanSpinEnabled={fanSpinEnabled}
            onSelect={onSelectComponent}
          />
        );
      })}

      {/* Articulated Lid Pivot (0° closed flat, 108° open, 135° wide, 360° HP tablet fold) */}
      <group
        ref={lidPivotRef}
        name={`lid-pivot-${notebook.id}`}
        position={[0, currentHingeYRef.current, hingeZ]}
        rotation={[-THREE.MathUtils.degToRad(lidAngleDeg), 0, 0]}
      >
        {displayComponents.map((component) => {
          const isSelected = selectedComponentId === component.id;
          return (
            <ComponentNode
              key={component.id}
              notebookId={notebook.id}
              component={component}
              explodeFactor={explodeFactor}
              viewMode={viewMode}
              isSelected={isSelected}
              isDimmed={hasSelection && !isSelected}
              isRemoved={removedSet.has(component.id)}
              experienceMode={experienceMode}
              studioTheme={studioTheme}
              fanSpinEnabled={fanSpinEnabled}
              isArticulatedLidChild
              onSelect={onSelectComponent}
            />
          );
        })}
      </group>
    </group>
  );
}
