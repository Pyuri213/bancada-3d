'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { NotebookComponent, NotebookModel, ViewMode } from '@/types/notebook';
import { computeExplodedY, getSubsystemColor } from '@/lib/data';

interface NotebookModel3DProps {
  notebook: NotebookModel;
  explodeFactor: number;
  viewMode: ViewMode;
  selectedComponentId: string | null;
  removedComponentIds?: string[];
  onSelectComponent: (id: string | null) => void;
}

type GeometryKind =
  | 'dual-fan'
  | 'fan'
  | 'chipset'
  | 'flat'
  | 'motherboard'
  | 'cpu'
  | 'battery'
  | 'port'
  | 'display'
  | 'hinges'
  | 'keyboard'
  | 'palmrest'
  | 'ram'
  | 'nvme'
  | 'hdd'
  | 'odd'
  | 'power-board'
  | 'chassis';

function classifyComponent(c: NotebookComponent): GeometryKind {
  const id = c.id.toLowerCase();
  const name = c.name.toLowerCase();
  const [w, , d] = c.size;

  if (c.subsystem === 'flats') return 'flat';
  if (c.subsystem === 'display') return 'display';
  if (id.includes('hinge') || name.includes('dobradi')) return 'hinges';

  if (c.subsystem === 'thermal') {
    if (name.includes('duas') || (id.includes('fans') && w > d * 2)) {
      return 'dual-fan';
    }
    if (
      id.includes('cool') ||
      id.includes('fan') ||
      name.includes('cooler') ||
      name.includes('ventoinha')
    ) {
      return 'fan';
    }
    return 'chipset';
  }

  if (c.subsystem === 'logic') {
    if (
      id.includes('mobo') ||
      name.includes('placa-mãe') ||
      name.includes('system board')
    ) {
      return 'motherboard';
    }
    if (id.includes('cpu') || name.includes('cpu')) return 'cpu';
    return 'power-board';
  }

  if (c.subsystem === 'memory') return 'ram';

  if (c.subsystem === 'storage') {
    if (id.includes('nvme') || name.includes('nvme') || name.includes('m.2')) {
      return 'nvme';
    }
    if (id.includes('odd') || name.includes('dvd') || name.includes('caddy')) {
      return 'odd';
    }
    return 'hdd';
  }

  if (c.subsystem === 'power') {
    if (id.includes('bat') || name.includes('bateria')) return 'battery';
    return 'port';
  }

  if (c.subsystem === 'interface') {
    if (
      id.includes('palmrest') ||
      name.includes('palmrest') ||
      name.includes('chassi superior')
    ) {
      return 'palmrest';
    }
    if (id.includes('power') || name.includes('power') || name.includes('ls-')) {
      return 'power-board';
    }
    if (id.includes('key') || id.includes('kb') || name.includes('teclado')) {
      return 'keyboard';
    }
    return 'power-board';
  }

  return 'chassis';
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

interface VisualStyle {
  color: string;
  emissive: string;
  emissiveIntensity: number;
  opacity: number;
  transparent: boolean;
  depthWrite: boolean;
  metalness: number;
  roughness: number;
  edgeColor: string;
  edgeOpacity: number;
}

function computeVisualStyle(
  component: NotebookComponent,
  viewMode: ViewMode,
  isSelected: boolean,
  isHovered: boolean
): VisualStyle {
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

  // Subsystem material character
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

function SpinningFanRotor({
  radius,
  height,
  position,
  bladeColor,
}: {
  radius: number;
  height: number;
  position: [number, number, number];
  bladeColor: string;
}) {
  const rotorRef = useRef<THREE.Group>(null);
  const blades = useMemo(() => Array.from({ length: 7 }, (_, i) => i), []);

  useFrame((_, delta) => {
    if (rotorRef.current) {
      rotorRef.current.rotation.y += delta * 2.4;
    }
  });

  return (
    <group position={position} ref={rotorRef}>
      <mesh castShadow>
        <cylinderGeometry args={[radius * 0.36, radius * 0.36, height, 16]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.3} />
      </mesh>
      {blades.map((idx) => {
        const angle = (idx / blades.length) * Math.PI * 2;
        return (
          <group key={idx} rotation={[0, angle, 0]}>
            <mesh
              position={[radius * 0.62, 0, 0]}
              rotation={[0.28, 0.15, 0]}
            >
              <boxGeometry args={[radius * 0.68, height * 0.55, radius * 0.2]} />
              <meshStandardMaterial
                color={bladeColor}
                metalness={0.35}
                roughness={0.5}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function KeyboardOverlay({
  width,
  depth,
  y,
  opacity,
  transparent,
}: {
  width: number;
  depth: number;
  y: number;
  opacity: number;
  transparent: boolean;
}) {
  const rows = 5;
  const cols = 14;
  const keyItems = useMemo(() => {
    const items: Array<{ x: number; z: number; w: number; d: number; key: string }> = [];
    const padX = width * 0.04;
    const padZ = depth * 0.08;
    const usableW = width - padX * 2;
    const usableD = depth - padZ * 2;
    const rowGap = usableD / rows;
    const colGap = usableW / cols;

    for (let r = 0; r < rows; r++) {
      const z = -usableD / 2 + rowGap * (r + 0.5);
      const kd = rowGap * 0.72;
      if (r === rows - 1) {
        // Bottom row with wide spacebar
        const spaceW = colGap * 5.2;
        items.push({ x: 0, z, w: spaceW, d: kd, key: `r${r}-space` });
        items.push({ x: -spaceW * 0.75, z, w: colGap * 1.4, d: kd, key: `r${r}-l1` });
        items.push({ x: -spaceW * 1.05, z, w: colGap * 1.2, d: kd, key: `r${r}-l2` });
        items.push({ x: spaceW * 0.75, z, w: colGap * 1.4, d: kd, key: `r${r}-r1` });
        items.push({ x: spaceW * 1.05, z, w: colGap * 1.2, d: kd, key: `r${r}-r2` });
      } else {
        for (let c = 0; c < cols; c++) {
          const x = -usableW / 2 + colGap * (c + 0.5);
          items.push({
            x,
            z,
            w: colGap * 0.82,
            d: kd,
            key: `r${r}-c${c}`,
          });
        }
      }
    }
    return items;
  }, [width, depth]);

  return (
    <group position={[0, y, 0]}>
      {keyItems.map((k) => (
        <mesh key={k.key} position={[k.x, 0, k.z]}>
          <boxGeometry args={[k.w, 0.08, k.d]} />
          <meshStandardMaterial
            color="#090d16"
            roughness={0.75}
            metalness={0.15}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      ))}
    </group>
  );
}

interface ComponentNodeProps {
  component: NotebookComponent;
  explodeFactor: number;
  viewMode: ViewMode;
  isSelected: boolean;
  isRemoved: boolean;
  onSelect: (id: string) => void;
}

function applyFadeToGroup(
  group: THREE.Group,
  fadeFactor: number
) {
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

function ComponentNode({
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

  const kind = useMemo(() => classifyComponent(component), [component]);
  const [w, h, d] = component.size;
  const edgeGeo = useBoxEdges(component.size);
  const initialY = useMemo(
    () => computeExplodedY(component.position[1], component.layer, explodeFactor),
    // Only for initial mount position; animated updates happen in useFrame
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [component.id]
  );

  const style = computeVisualStyle(component, viewMode, isSelected, hovered && !isRemoved);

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

      // Animate removal progress (0 = installed, 1 = removed)
      const targetRemoval = isRemoved ? 1 : 0;
      const prevRemoval = removalProgressRef.current;
      const removeT = Math.min(1, delta * 5.5);
      const nextRemoval =
        Math.abs(targetRemoval - prevRemoval) < 0.002
          ? targetRemoval
          : THREE.MathUtils.lerp(prevRemoval, targetRemoval, removeT);
      removalProgressRef.current = nextRemoval;

      // Compute directional removal offset + subtle tilt
      let offsetX = 0;
      let offsetY = 0;
      let rotX = 0;
      let rotZ = 0;

      if (component.layer === 0) {
        // Bottom cover / service panel drops downward
        offsetY = -9.5 * nextRemoval;
        rotX = 0.08 * nextRemoval;
      } else if (kind === 'odd') {
        // DVD / Caddy slides outward from its bay side
        const dir = component.position[0] >= 0 ? 1 : -1;
        offsetX = dir * 16 * nextRemoval;
        offsetY = 0.8 * nextRemoval;
        rotZ = -dir * 0.06 * nextRemoval;
      } else {
        // Standard internal / upper components lift cleanly upward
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

      // Smooth fade-out while animating removal or reinstall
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

  const renderDetails = () => {
    switch (kind) {
      case 'fan': {
        const fanR = Math.min(w, d) * 0.39;
        return (
          <group>
            {/* Outer shroud */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h * 0.72, d]} />
              {mainMaterial}
            </mesh>
            {/* Circular blower ring */}
            <mesh position={[w * 0.05, h * 0.14, 0]}>
              <cylinderGeometry args={[fanR * 1.05, fanR * 1.08, h * 0.68, 24]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
            </mesh>
            {/* Recessed rotor well */}
            <mesh position={[w * 0.05, h * 0.36, 0]}>
              <cylinderGeometry args={[fanR * 0.88, fanR * 0.88, h * 0.25, 24]} />
              <meshStandardMaterial color="#020617" roughness={0.9} />
            </mesh>
            {/* Spinning fan blades */}
            <SpinningFanRotor
              radius={fanR * 0.85}
              height={h * 0.42}
              position={[w * 0.05, h * 0.32, 0]}
              bladeColor="#475569"
            />
            {/* Copper heatpipe bar */}
            <mesh
              position={[w * 0.28, h * 0.34, -d * 0.12]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[h * 0.18, h * 0.18, w * 0.7, 12]} />
              <meshStandardMaterial color="#ea580c" metalness={0.85} roughness={0.22} />
            </mesh>
            {/* Exhaust radiator fins */}
            <mesh position={[-w * 0.36, h * 0.08, -d * 0.22]}>
              <boxGeometry args={[w * 0.22, h * 0.85, d * 0.42]} />
              <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.32} />
            </mesh>
          </group>
        );
      }

      case 'dual-fan': {
        const fanR = Math.min(d * 0.42, w * 0.16);
        const offsetX = w * 0.3;
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h * 0.6, d]} />
              {mainMaterial}
            </mesh>
            {[-offsetX, offsetX].map((fx, idx) => (
              <group key={idx} position={[fx, h * 0.16, 0]}>
                <mesh>
                  <cylinderGeometry args={[fanR * 1.05, fanR * 1.05, h * 0.65, 22]} />
                  <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
                </mesh>
                <mesh position={[0, h * 0.22, 0]}>
                  <cylinderGeometry args={[fanR * 0.86, fanR * 0.86, h * 0.22, 22]} />
                  <meshStandardMaterial color="#020617" roughness={0.9} />
                </mesh>
                <SpinningFanRotor
                  radius={fanR * 0.82}
                  height={h * 0.42}
                  position={[0, h * 0.22, 0]}
                  bladeColor="#64748b"
                />
              </group>
            ))}
            {/* Twin copper heatpipe bridge */}
            <mesh position={[0, h * 0.32, 0.35]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[h * 0.2, h * 0.2, w * 0.62, 12]} />
              <meshStandardMaterial color="#ea580c" metalness={0.88} roughness={0.2} />
            </mesh>
            <mesh position={[0, h * 0.32, -0.35]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[h * 0.2, h * 0.2, w * 0.56, 12]} />
              <meshStandardMaterial color="#f97316" metalness={0.85} roughness={0.24} />
            </mesh>
            {/* Center copper coldplate */}
            <mesh position={[0, h * 0.25, 0]}>
              <boxGeometry args={[3.2, h * 0.5, 2.2]} />
              <meshStandardMaterial color="#c2410c" metalness={0.82} roughness={0.26} />
            </mesh>
          </group>
        );
      }

      case 'chipset': {
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h * 0.65, d]} />
              {mainMaterial}
            </mesh>
            {/* Thermal pad / die cap */}
            <mesh position={[0, h * 0.38, 0]}>
              <boxGeometry args={[w * 0.65, h * 0.35, d * 0.65]} />
              <meshStandardMaterial color="#38bdf8" metalness={0.1} roughness={0.8} />
            </mesh>
          </group>
        );
      }

      case 'flat': {
        const isLongX = w >= d;
        const tabW = isLongX ? 0.55 : w * 0.96;
        const tabD = isLongX ? d * 0.96 : 0.55;
        const tabOffset = isLongX ? w / 2 - 0.25 : d / 2 - 0.25;
        return (
          <group>
            <mesh castShadow>
              <boxGeometry args={[w, Math.max(h, 0.08), d]} />
              {mainMaterial}
            </mesh>
            {/* Gold contact & ZIF connector tabs on both ends */}
            <mesh
              position={
                isLongX ? [-tabOffset, 0.03, 0] : [0, 0.03, -tabOffset]
              }
            >
              <boxGeometry args={[tabW, Math.max(h, 0.1) + 0.06, tabD]} />
              <meshStandardMaterial color="#f59e0b" metalness={0.85} roughness={0.25} />
            </mesh>
            <mesh
              position={isLongX ? [tabOffset, 0.03, 0] : [0, 0.03, tabOffset]}
            >
              <boxGeometry args={[tabW, Math.max(h, 0.1) + 0.06, tabD]} />
              <meshStandardMaterial color="#f59e0b" metalness={0.85} roughness={0.25} />
            </mesh>
          </group>
        );
      }

      case 'motherboard': {
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              {mainMaterial}
            </mesh>
            {/* CPU/SoC BGA package + silicon die */}
            <mesh position={[-w * 0.08, h * 0.85, -d * 0.08]}>
              <boxGeometry args={[Math.min(4.2, w * 0.16), h * 0.8, Math.min(4.2, d * 0.22)]} />
              <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.4} />
            </mesh>
            <mesh position={[-w * 0.08, h * 1.35, -d * 0.08]}>
              <boxGeometry args={[Math.min(2.2, w * 0.08), h * 0.45, Math.min(1.6, d * 0.1)]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.92} roughness={0.14} />
            </mesh>
            {/* Secondary chip / PCH */}
            <mesh position={[w * 0.14, h * 0.78, -d * 0.05]}>
              <boxGeometry args={[Math.min(2.8, w * 0.11), h * 0.7, Math.min(2.8, d * 0.15)]} />
              <meshStandardMaterial color="#0f172a" metalness={0.35} roughness={0.45} />
            </mesh>
            {/* VRM inductors & power rail cubes */}
            {[-0.22, -0.14, -0.06, 0.02].map((ox, i) => (
              <mesh key={i} position={[w * ox, h * 0.9, -d * 0.26]}>
                <boxGeometry args={[1.05, h * 1.2, 1.05]} />
                <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.38} />
              </mesh>
            ))}
            {/* Copper accent traces / gold cap row */}
            {[-0.18, -0.1, -0.02, 0.06, 0.14].map((ox, i) => (
              <mesh key={i} position={[w * ox, h * 0.85, d * 0.2]}>
                <cylinderGeometry args={[0.28, 0.28, h * 1.25, 10]} />
                <meshStandardMaterial color="#d97706" metalness={0.75} roughness={0.28} />
              </mesh>
            ))}
            {/* I/O port shields on left edge */}
            {[-0.26, -0.06, 0.14].map((oz, i) => (
              <mesh key={i} position={[-w * 0.47, h * 1.25, d * oz]}>
                <boxGeometry args={[1.1, h * 2.2, 1.6]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
              </mesh>
            ))}
          </group>
        );
      }

      case 'cpu': {
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h * 0.55, d]} />
              {mainMaterial}
            </mesh>
            {/* Silicon IHS */}
            <mesh position={[0, h * 0.42, 0]}>
              <boxGeometry args={[w * 0.72, h * 0.45, d * 0.52]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.18} />
            </mesh>
            {/* Gold pin-1 alignment triangle dot */}
            <mesh position={[-w * 0.36, h * 0.32, d * 0.36]}>
              <boxGeometry args={[0.35, 0.08, 0.35]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        );
      }

      case 'battery': {
        const cellCount = w > 18 ? 4 : 3;
        const cellW = (w * 0.92) / cellCount;
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h * 0.78, d]} />
              {mainMaterial}
            </mesh>
            {/* Subtle multi-cell rounded ribs */}
            {Array.from({ length: cellCount }).map((_, idx) => {
              const cx = -w * 0.46 + cellW * (idx + 0.5);
              return (
                <mesh key={idx} position={[cx, h * 0.14, 0]}>
                  <boxGeometry args={[cellW * 0.88, h * 0.65, d * 0.88]} />
                  <meshStandardMaterial
                    color="#1f2937"
                    metalness={0.25}
                    roughness={0.62}
                    transparent={style.transparent}
                    opacity={style.opacity}
                  />
                </mesh>
              );
            })}
            {/* Connector tab */}
            <mesh position={[w * 0.15, 0, d * 0.52]}>
              <boxGeometry args={[2.2, h * 0.52, 0.65]} />
              <meshStandardMaterial color="#f59e0b" metalness={0.7} roughness={0.3} />
            </mesh>
            {/* Safety warning stripe */}
            <mesh position={[-w * 0.18, h * 0.48, 0]}>
              <boxGeometry args={[w * 0.34, 0.04, d * 0.28]} />
              <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.2} />
            </mesh>
          </group>
        );
      }

      case 'port': {
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              {mainMaterial}
            </mesh>
            {/* Metallic barrel / USB-C cage accent */}
            <mesh position={[0, 0.05, 0]}>
              <boxGeometry args={[w * 1.04, h * 0.68, d * 0.78]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
            </mesh>
          </group>
        );
      }

      case 'display': {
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
                metalness={0.65}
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
              <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={0.6} />
            </mesh>
          </group>
        );
      }

      case 'hinges': {
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h * 0.35, d * 0.45]} />
              {mainMaterial}
            </mesh>
            {[-w * 0.42, w * 0.42].map((hx, idx) => (
              <mesh key={idx} position={[hx, h * 0.15, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[h * 0.42, h * 0.42, w * 0.16, 16]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.26} />
              </mesh>
            ))}
          </group>
        );
      }

      case 'ram': {
        const isDual = component.name.toLowerCase().includes('2x') || h >= 0.5;
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h * (isDual ? 0.42 : 0.9), d]} />
              {mainMaterial}
            </mesh>
            {/* Gold contact finger edge */}
            <mesh position={[0, 0, d * 0.48]}>
              <boxGeometry args={[w * 0.96, h * 0.48, 0.22]} />
              <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.2} />
            </mesh>
            {/* DRAM IC chips */}
            {[-0.32, -0.11, 0.11, 0.32].map((ox, i) => (
              <mesh key={i} position={[w * ox, h * 0.32, -d * 0.08]}>
                <boxGeometry args={[w * 0.15, 0.12, d * 0.44]} />
                <meshStandardMaterial color="#0f172a" roughness={0.55} />
              </mesh>
            ))}
          </group>
        );
      }

      case 'nvme': {
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              {mainMaterial}
            </mesh>
            {/* Gold M-key edge */}
            <mesh position={[-w * 0.48, 0, 0]}>
              <boxGeometry args={[0.35, h * 0.95, d * 0.94]} />
              <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.22} />
            </mesh>
            {/* Controller + NAND chips */}
            <mesh position={[-w * 0.2, h * 0.55, 0]}>
              <boxGeometry args={[w * 0.18, 0.1, d * 0.72]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.24} />
            </mesh>
            <mesh position={[w * 0.18, h * 0.55, 0]}>
              <boxGeometry args={[w * 0.38, 0.1, d * 0.78]} />
              <meshStandardMaterial color="#0f172a" roughness={0.5} />
            </mesh>
          </group>
        );
      }

      case 'hdd': {
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              {mainMaterial}
            </mesh>
            {/* Label band */}
            <mesh position={[0, h * 0.52, 0]}>
              <boxGeometry args={[w * 0.72, 0.04, d * 0.66]} />
              <meshStandardMaterial
                color="#e2e8f0"
                metalness={0.2}
                roughness={0.6}
                transparent={style.transparent}
                opacity={style.opacity}
              />
            </mesh>
            {/* SATA connector tab */}
            <mesh position={[w * 0.48, -h * 0.1, 0]}>
              <boxGeometry args={[0.35, h * 0.4, d * 0.42]} />
              <meshStandardMaterial color="#0f172a" roughness={0.6} />
            </mesh>
          </group>
        );
      }

      case 'odd': {
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              {mainMaterial}
            </mesh>
            {/* Spindle center detail */}
            <mesh position={[0, h * 0.52, 0]}>
              <cylinderGeometry args={[Math.min(w, d) * 0.28, Math.min(w, d) * 0.28, 0.05, 24]} />
              <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
            </mesh>
            {/* Front bezel strip */}
            <mesh position={[w * 0.49, 0, 0]}>
              <boxGeometry args={[0.28, h * 1.05, d * 0.98]} />
              <meshStandardMaterial color="#0f172a" roughness={0.5} />
            </mesh>
          </group>
        );
      }

      case 'keyboard': {
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              {mainMaterial}
            </mesh>
            <KeyboardOverlay
              width={w}
              depth={d}
              y={h * 0.55}
              opacity={style.opacity}
              transparent={style.transparent}
            />
          </group>
        );
      }

      case 'palmrest': {
        const hasKeyboard = component.name.toLowerCase().includes('teclado');
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              {mainMaterial}
            </mesh>
            {/* Touchpad outline recess */}
            <mesh position={[0, h * 0.52, d * 0.27]}>
              <boxGeometry args={[w * 0.27, 0.04, d * 0.24]} />
              <meshStandardMaterial
                color="#0f172a"
                roughness={0.45}
                metalness={0.2}
                transparent={style.transparent}
                opacity={style.opacity}
              />
            </mesh>
            {hasKeyboard && (
              <group position={[0, 0, -d * 0.14]}>
                <KeyboardOverlay
                  width={w * 0.86}
                  depth={d * 0.44}
                  y={h * 0.54}
                  opacity={style.opacity}
                  transparent={style.transparent}
                />
              </group>
            )}
          </group>
        );
      }

      case 'power-board': {
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              {mainMaterial}
            </mesh>
            {/* Microswitch button dome */}
            <mesh position={[0, h * 0.65, 0]}>
              <cylinderGeometry args={[0.38, 0.45, Math.max(h, 0.25), 14]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.6} roughness={0.3} />
            </mesh>
          </group>
        );
      }

      default: {
        // Base chassis / service cover / top bezel
        const isBase = component.layer === 0 && w > 28;
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              {mainMaterial}
            </mesh>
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
          </group>
        );
      }
    }
  };

  return (
    <group
      ref={groupRef}
      name={component.id}
      position={[component.position[0], initialY, component.position[2]]}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {renderDetails()}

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
