'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Grid, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { AlertTriangle, Box, Compass, Layers } from 'lucide-react';
import type { NotebookModel, ViewMode } from '@/types/notebook';
import {
  computeExplodedY,
  getLayerName,
  getRiskLabel,
  getSubsystemLabel,
} from '@/lib/data';
import { NotebookModel3D } from './NotebookModel3D';
import { TestPointPins } from './TestPointPins';

export interface NotebookCanvasProps {
  notebook: NotebookModel;
  explodeFactor: number;
  viewMode: ViewMode;
  selectedComponentId: string | null;
  selectedTestPointId: string | null;
  removedComponentIds?: string[];
  onSelectComponent: (id: string | null) => void;
  onSelectTestPoint: (id: string | null) => void;
  resetSignal?: number;
}

class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return {
      hasError: true,
      message: error?.message || 'Erro ao inicializar WebGL.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-slate-950 p-6 text-center">
          <div className="max-w-md rounded-xl border border-rose-500/40 bg-slate-900/90 p-6 shadow-2xl">
            <AlertTriangle className="mx-auto mb-3 h-9 w-9 text-rose-400" />
            <h3 className="text-base font-semibold text-slate-100">
              Falha no Visualizador 3D (WebGL)
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Não foi possível iniciar o contexto WebGL neste navegador ou GPU.
              Verifique se a aceleração de hardware está ativada.
            </p>
            <p className="mt-3 rounded border border-slate-800 bg-slate-950 px-3 py-1.5 font-mono text-[11px] text-rose-300">
              {this.state.message}
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

interface SmartCameraControllerProps {
  notebook: NotebookModel;
  explodeFactor: number;
  selectedComponentId: string | null;
  selectedTestPointId: string | null;
  resetSignal?: number;
}

function getHeroView(
  notebook: NotebookModel,
  aspect: number
): {
  position: THREE.Vector3;
  target: THREE.Vector3;
} {
  const { width, depth } = notebook.dimensionsCm;
  const maxDim = Math.max(width, depth);
  // Pull camera back on portrait/narrow screens so the full notebook stays framed
  const portraitScale = aspect < 1 ? Math.min(2.15, Math.max(1, 1.08 / aspect)) : 1;
  const target = new THREE.Vector3(0, 6.5, -2.5);
  const position = new THREE.Vector3(
    maxDim * 0.92 * portraitScale,
    maxDim * 0.72 * portraitScale,
    maxDim * 1.08 * portraitScale
  );
  return { position, target };
}

function SmartCameraController({
  notebook,
  explodeFactor,
  selectedComponentId,
  selectedTestPointId,
  resetSignal,
}: SmartCameraControllerProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera, size } = useThree();

  const animatingRef = useRef(false);
  const desiredPosRef = useRef(new THREE.Vector3());
  const desiredTargetRef = useRef(new THREE.Vector3());
  const prevNotebookIdRef = useRef<string | null>(null);
  const prevResetRef = useRef<number | undefined>(resetSignal);
  const prevFocusKeyRef = useRef<string>('');

  // Reset to hero isometric framing on notebook change or resetSignal bump
  useEffect(() => {
    const isNewNotebook = prevNotebookIdRef.current !== notebook.id;
    const isReset =
      resetSignal !== undefined && resetSignal !== prevResetRef.current;

    if (isNewNotebook || isReset) {
      const aspect = size.width / Math.max(1, size.height);
      const hero = getHeroView(notebook, aspect);
      // Adjust Y height gently when exploded so top display stays framed
      const explodeBoost = explodeFactor * 8.5;
      desiredTargetRef.current.set(
        hero.target.x,
        hero.target.y + explodeBoost * 0.7,
        hero.target.z
      );
      desiredPosRef.current.set(
        hero.position.x + explodeBoost * 0.4,
        hero.position.y + explodeBoost * 0.9,
        hero.position.z + explodeBoost * 0.5
      );
      animatingRef.current = true;
      prevNotebookIdRef.current = notebook.id;
      prevResetRef.current = resetSignal;
      prevFocusKeyRef.current = '';
    }
  }, [notebook, resetSignal, explodeFactor, size.width, size.height]);

  // Smoothly focus when selecting a test point or component
  useEffect(() => {
    const focusKey = `${notebook.id}:${selectedTestPointId ?? ''}:${selectedComponentId ?? ''}`;
    if (focusKey === prevFocusKeyRef.current) return;
    prevFocusKeyRef.current = focusKey;

    if (!selectedTestPointId && !selectedComponentId) return;

    if (selectedTestPointId) {
      const tp = notebook.testPoints.find((t) => t.id === selectedTestPointId);
      if (tp) {
        const comp = notebook.components.find((c) => c.id === tp.componentId);
        const layer = comp?.layer ?? 2;
        const y = computeExplodedY(tp.position[1], layer, explodeFactor);
        const target = new THREE.Vector3(tp.position[0], y + 1.2, tp.position[2]);
        desiredTargetRef.current.copy(target);
        desiredPosRef.current.set(
          target.x + 12,
          target.y + 11,
          target.z + 15
        );
        animatingRef.current = true;
        return;
      }
    }

    if (selectedComponentId) {
      const comp = notebook.components.find((c) => c.id === selectedComponentId);
      if (comp) {
        const y = computeExplodedY(comp.position[1], comp.layer, explodeFactor);
        const target = new THREE.Vector3(comp.position[0], y, comp.position[2]);
        const radius = Math.max(
          11,
          Math.max(comp.size[0], comp.size[1], comp.size[2]) * 1.15
        );
        desiredTargetRef.current.copy(target);
        desiredPosRef.current.set(
          target.x + radius * 0.72,
          target.y + radius * 0.62,
          target.z + radius * 0.92
        );
        animatingRef.current = true;
      }
    }
  }, [notebook, selectedComponentId, selectedTestPointId, explodeFactor]);

  useFrame((_, delta) => {
    if (!animatingRef.current || !controlsRef.current) return;

    const alpha = Math.min(1, delta * 5.2);
    camera.position.lerp(desiredPosRef.current, alpha);
    controlsRef.current.target.lerp(desiredTargetRef.current, alpha);
    controlsRef.current.update();

    const posDist = camera.position.distanceTo(desiredPosRef.current);
    const tgtDist = controlsRef.current.target.distanceTo(
      desiredTargetRef.current
    );
    if (posDist < 0.08 && tgtDist < 0.08) {
      animatingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      minDistance={7}
      maxDistance={135}
      maxPolarAngle={Math.PI * 0.495}
      onStart={() => {
        animatingRef.current = false;
      }}
    />
  );
}

const VIEW_MODE_META: Record<
  ViewMode,
  {
    label: string;
    accentClass: string;
    legends: Array<{ color: string; label: string }>;
  }
> = {
  normal: {
    label: 'Normal (Subsistemas)',
    accentClass: 'border-cyan-500/40 text-cyan-300',
    legends: [
      { color: '#10b981', label: 'Lógica' },
      { color: '#f97316', label: 'Térmico' },
      { color: '#ef4444', label: 'Energia' },
      { color: '#ec4899', label: 'Flats' },
      { color: '#3b82f6', label: 'RAM' },
      { color: '#8b5cf6', label: 'Storage' },
    ],
  },
  xray: {
    label: 'Raio-X (Carcaça Translúcida)',
    accentClass: 'border-sky-500/50 text-sky-300',
    legends: [
      { color: '#38bdf8', label: 'Carcaça 16%' },
      { color: '#10b981', label: 'Internos Visíveis' },
    ],
  },
  risk: {
    label: 'Mapa de Risco',
    accentClass: 'border-rose-500/50 text-rose-300',
    legends: [
      { color: '#ef4444', label: 'Crítico' },
      { color: '#f97316', label: 'Alto' },
      { color: '#eab308', label: 'Médio' },
      { color: '#475569', label: 'Baixo' },
    ],
  },
  testpoints: {
    label: 'Pontos de Teste (Multímetro)',
    accentClass: 'border-emerald-500/50 text-emerald-300',
    legends: [
      { color: '#06b6d4', label: 'Pin TP' },
      { color: '#10b981', label: 'Ativo' },
    ],
  },
};

export function NotebookCanvas({
  notebook,
  explodeFactor,
  viewMode,
  selectedComponentId,
  selectedTestPointId,
  removedComponentIds = [],
  onSelectComponent,
  onSelectTestPoint,
  resetSignal,
}: NotebookCanvasProps) {
  const [contextLost, setContextLost] = useState(false);

  const selectedComponent = useMemo(
    () => notebook.components.find((c) => c.id === selectedComponentId) ?? null,
    [notebook.components, selectedComponentId]
  );

  const selectedTestPoint = useMemo(
    () => notebook.testPoints.find((t) => t.id === selectedTestPointId) ?? null,
    [notebook.testPoints, selectedTestPointId]
  );

  const modeMeta = VIEW_MODE_META[viewMode];

  return (
    <div className="relative h-full w-full overflow-hidden bg-slate-950 select-none touch-none">
      <WebGLErrorBoundary>
        {contextLost ? (
          <div className="flex h-full w-full items-center justify-center p-6 text-center">
            <div className="max-w-sm rounded-xl border border-amber-500/40 bg-slate-900/90 p-5">
              <AlertTriangle className="mx-auto mb-2 h-8 w-8 text-amber-400" />
              <p className="text-sm font-medium text-slate-100">
                Contexto WebGL perdido
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Tente recarregar a página para restaurar o visualizador 3D.
              </p>
            </div>
          </div>
        ) : (
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [36, 28, 42], fov: 38, near: 0.5, far: 450 }}
            gl={{
              antialias: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.08,
            }}
            onCreated={({ gl }) => {
              const canvas = gl.domElement;
              const onLost = (e: Event) => {
                e.preventDefault();
                setContextLost(true);
              };
              const onRestored = () => {
                setContextLost(false);
              };
              canvas.addEventListener('webglcontextlost', onLost, false);
              canvas.addEventListener('webglcontextrestored', onRestored, false);
            }}
            onPointerMissed={() => {
              onSelectComponent(null);
              onSelectTestPoint(null);
            }}
          >
            <color attach="background" args={['#020617']} />
            <fog attach="fog" args={['#020617', 75, 220]} />

            {/* Procedural offline environment for clean metal/glass reflections */}
            <Environment resolution={128} frames={1}>
              <Lightformer
                form="rect"
                intensity={1.6}
                position={[0, 18, 0]}
                rotation={[Math.PI / 2, 0, 0]}
                scale={[40, 40, 1]}
                color="#e0f2fe"
              />
              <Lightformer
                form="rect"
                intensity={1.1}
                position={[-20, 12, 16]}
                rotation={[0, Math.PI / 3, 0]}
                scale={[22, 10, 1]}
                color="#38bdf8"
              />
              <Lightformer
                form="rect"
                intensity={0.9}
                position={[22, 10, -14]}
                rotation={[0, -Math.PI / 2.5, 0]}
                scale={[20, 10, 1]}
                color="#fed7aa"
              />
            </Environment>

            {/* 3-point + hemisphere technical lighting */}
            <ambientLight intensity={0.42} />
            <hemisphereLight args={['#cbd5e1', '#0f172a', 0.65]} />
            <directionalLight
              position={[28, 44, 30]}
              intensity={1.35}
              color="#f8fafc"
              castShadow
              shadow-mapSize={[2048, 2048]}
              shadow-camera-left={-35}
              shadow-camera-right={35}
              shadow-camera-top={35}
              shadow-camera-bottom={-35}
              shadow-camera-near={5}
              shadow-camera-far={120}
              shadow-bias={-0.0004}
            />
            <directionalLight
              position={[-28, 24, -22]}
              intensity={0.55}
              color="#38bdf8"
            />
            <pointLight
              position={[0, 14, 24]}
              intensity={0.45}
              distance={65}
              color="#e2e8f0"
            />

            {/* Technical workbench grid */}
            <Grid
              position={[0, -0.95, 0]}
              args={[140, 140]}
              cellSize={2}
              cellThickness={0.55}
              cellColor="#1e293b"
              sectionSize={10}
              sectionThickness={1.1}
              sectionColor="#0e7490"
              fadeDistance={95}
              fadeStrength={1.6}
              infiniteGrid
            />

            {/* Subtle shadow catcher plane under grid */}
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              position={[0, -0.96, 0]}
              receiveShadow
            >
              <planeGeometry args={[120, 120]} />
              <shadowMaterial transparent opacity={0.32} />
            </mesh>

            {/* Main procedural notebook assembly */}
            <NotebookModel3D
              notebook={notebook}
              explodeFactor={explodeFactor}
              viewMode={viewMode}
              selectedComponentId={selectedComponentId}
              removedComponentIds={removedComponentIds}
              onSelectComponent={onSelectComponent}
            />

            {/* Test point 3D pins */}
            <TestPointPins
              notebook={notebook}
              explodeFactor={explodeFactor}
              viewMode={viewMode}
              selectedComponentId={selectedComponentId}
              selectedTestPointId={selectedTestPointId}
              removedComponentIds={removedComponentIds}
              onSelectTestPoint={onSelectTestPoint}
            />

            <SmartCameraController
              notebook={notebook}
              explodeFactor={explodeFactor}
              selectedComponentId={selectedComponentId}
              selectedTestPointId={selectedTestPointId}
              resetSignal={resetSignal}
            />
          </Canvas>
        )}
      </WebGLErrorBoundary>

      {/* HUD: Top-left View Mode & Legend (compact on mobile) */}
      <div className="pointer-events-none absolute top-2.5 left-2.5 flex flex-col gap-1 sm:top-3 sm:left-3 sm:gap-1.5">
        <div
          className={`inline-flex w-fit items-center gap-1.5 rounded-lg border bg-slate-950/85 px-2 py-0.5 text-[10px] font-semibold backdrop-blur-md sm:gap-2 sm:px-2.5 sm:py-1 sm:text-[11px] ${modeMeta.accentClass}`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {modeMeta.label}
        </div>
        <div className="hidden flex-wrap items-center gap-x-2.5 gap-y-1 rounded-lg border border-slate-800/80 bg-slate-950/75 px-2.5 py-1 text-[10px] text-slate-300 backdrop-blur-md sm:flex">
          {modeMeta.legends.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1">
              <span
                className="inline-block h-2 w-2 rounded-sm"
                style={{ backgroundColor: item.color }}
              />
              {item.label}
            </span>
          ))}
        </div>
      </div>

      {/* HUD: Top-right Controls hint */}
      <div className="pointer-events-none absolute top-3 right-3 hidden items-center gap-1.5 rounded-lg border border-slate-800/80 bg-slate-950/75 px-2.5 py-1 text-[10px] text-slate-400 backdrop-blur-md md:flex">
        <Compass className="h-3 w-3 text-cyan-400/80" />
        Arraste: girar · Scroll: zoom · Clique: inspecionar
      </div>

      {/* HUD: Bottom-left Dimensions */}
      <div className="pointer-events-none absolute bottom-2.5 left-2.5 flex items-center gap-1.5 rounded-lg border border-slate-800/80 bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] text-slate-300 backdrop-blur-md sm:bottom-3 sm:left-3 sm:gap-2 sm:px-2.5 sm:py-1">
        <Box className="h-3 w-3 text-cyan-400" />
        <span>
          {notebook.dimensionsCm.width} × {notebook.dimensionsCm.depth} ×{' '}
          {notebook.dimensionsCm.height} cm
        </span>
        <span className="hidden text-slate-600 sm:inline">|</span>
        <span className="hidden text-slate-400 sm:inline">1 un = 1 cm</span>
      </div>

      {/* HUD: Bottom-right Selected Component / Test Point Readout */}
      {(selectedTestPoint || selectedComponent) && (
        <div className="pointer-events-none absolute right-2.5 bottom-2.5 max-w-[55vw] rounded-lg border border-cyan-500/40 bg-slate-950/88 px-2.5 py-1.5 text-right shadow-xl backdrop-blur-md sm:right-3 sm:bottom-3 sm:max-w-xs sm:px-3 sm:py-2">
          {selectedTestPoint ? (
            <>
              <div className="flex items-center justify-end gap-1.5">
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                  {selectedTestPoint.id}
                </span>
                <span className="hidden text-[10px] text-slate-400 sm:inline">
                  {selectedTestPoint.scale}
                </span>
              </div>
              <p className="mt-0.5 truncate text-[11px] font-semibold text-slate-100 sm:mt-1 sm:text-xs">
                {selectedTestPoint.name}
              </p>
            </>
          ) : selectedComponent ? (
            <>
              <div className="flex items-center justify-end gap-1 text-[10px] text-slate-400 sm:gap-1.5">
                <Layers className="h-3 w-3 text-cyan-400" />
                <span>
                  C{selectedComponent.layer} ·{' '}
                  {getSubsystemLabel(selectedComponent.subsystem)}
                </span>
              </div>
              <p className="mt-0.5 truncate text-[11px] font-semibold text-slate-100 sm:text-xs">
                {selectedComponent.name}
              </p>
              <p className="mt-0.5 hidden text-[10px] text-slate-400 sm:block">
                {getLayerName(selectedComponent.layer)} · Risco{' '}
                <span className="font-semibold text-slate-200">
                  {getRiskLabel(selectedComponent.riskLevel)}
                </span>
              </p>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
