'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  ChevronLeft,
  ChevronRight,
  Layers,
  SlidersHorizontal,
} from 'lucide-react';
import { notebooks } from '@/lib/data';
import {
  loadChecklistProgress,
  loadMeasurementNotes,
  resetChecklistProgress,
  setMeasurementNote,
  toggleChecklistStep,
} from '@/lib/storage';
import type {
  ChecklistProgressMap,
  MeasurementNotesMap,
  ViewMode,
} from '@/types/notebook';
import { ViewerToolbar } from '@/components/viewer3d';
import { TopHeader } from './TopHeader';
import { LeftSidebar, type LeftSidebarTab } from './LeftSidebar';
import { ComponentInspectorPanel } from './ComponentInspectorPanel';
import {
  BenchToolsModal,
  type BenchToolsModalTab,
} from './BenchToolsModal';

function CanvasLoadingSkeleton() {
  return (
    <div className="bg-workbench-grid flex h-full w-full flex-col items-center justify-center gap-3 text-center">
      <div className="relative h-14 w-14">
        <div className="absolute inset-0 animate-ping rounded-xl border border-cyan-500/30" />
        <div className="flex h-full w-full items-center justify-center rounded-xl border border-cyan-500/50 bg-slate-950/90 text-cyan-400">
          <Layers className="h-6 w-6 animate-pulse" />
        </div>
      </div>
      <div>
        <p className="text-xs font-semibold tracking-wide text-slate-200">
          Inicializando Engine 3D...
        </p>
        <p className="mt-0.5 font-mono text-[10px] text-slate-500">
          Montando geometria procedural e camadas
        </p>
      </div>
    </div>
  );
}

const NotebookCanvas = dynamic(
  () => import('@/components/viewer3d').then((mod) => mod.NotebookCanvas),
  {
    ssr: false,
    loading: () => <CanvasLoadingSkeleton />,
  }
);

export function WorkbenchApp() {
  const [activeNotebookId, setActiveNotebookId] = useState<string>(
    notebooks[0]?.id ?? 'asus-x550l'
  );
  const [explodeFactor, setExplodeFactor] = useState<number>(0.45);
  const [viewMode, setViewMode] = useState<ViewMode>('normal');
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(
    null
  );
  const [selectedTestPointId, setSelectedTestPointId] = useState<string | null>(
    null
  );
  const [resetSignal, setResetSignal] = useState<number>(0);

  const [sidebarTab, setSidebarTab] = useState<LeftSidebarTab>('parts');
  const [leftOpen, setLeftOpen] = useState<boolean>(true);
  const [rightOpen, setRightOpen] = useState<boolean>(true);

  const [toolsModalOpen, setToolsModalOpen] = useState<boolean>(false);
  const [toolsModalTab, setToolsModalTab] =
    useState<BenchToolsModalTab>('multimeter');

  const [checklistProgress, setChecklistProgress] =
    useState<ChecklistProgressMap>({});
  const [measurements, setMeasurements] = useState<MeasurementNotesMap>({});

  const activeNotebook = useMemo(
    () =>
      notebooks.find((nb) => nb.id === activeNotebookId) ?? notebooks[0],
    [activeNotebookId]
  );

  // Hydrate persisted state cleanly on client after mount / notebook change
  useEffect(() => {
    setChecklistProgress(loadChecklistProgress(activeNotebook.id));
    setMeasurements(loadMeasurementNotes(activeNotebook.id));
  }, [activeNotebook.id]);

  const handleSelectNotebook = useCallback((id: string) => {
    setActiveNotebookId(id);
    setSelectedComponentId(null);
    setSelectedTestPointId(null);
    setResetSignal((s) => s + 1);
  }, []);

  const handleSelectComponent = useCallback((id: string | null) => {
    setSelectedComponentId(id);
    if (id) {
      setSelectedTestPointId(null);
      setRightOpen(true);
    }
  }, []);

  const handleSelectTestPoint = useCallback((id: string | null) => {
    setSelectedTestPointId(id);
    if (id) {
      setSelectedComponentId(null);
      setRightOpen(true);
    }
  }, []);

  const handleFocusTestPoint = useCallback((testPointId: string) => {
    setViewMode('testpoints');
    setSelectedComponentId(null);
    setSelectedTestPointId(testPointId);
    setRightOpen(true);
  }, []);

  const handleClearSelection = useCallback(() => {
    setSelectedComponentId(null);
    setSelectedTestPointId(null);
  }, []);

  const handleResetCamera = useCallback(() => {
    setResetSignal((s) => s + 1);
  }, []);

  const handleOpenBenchTools = useCallback((tab?: BenchToolsModalTab) => {
    if (tab) setToolsModalTab(tab);
    setToolsModalOpen(true);
  }, []);

  const handleToggleChecklistStep = useCallback(
    (stepNumber: number) => {
      const updated = toggleChecklistStep(activeNotebook.id, stepNumber);
      setChecklistProgress(updated);
    },
    [activeNotebook.id]
  );

  const handleResetChecklist = useCallback(() => {
    resetChecklistProgress(activeNotebook.id);
    setChecklistProgress({});
  }, [activeNotebook.id]);

  const handleSaveMeasurement = useCallback(
    (targetId: string, value: string, notes?: string) => {
      const updated = setMeasurementNote(
        activeNotebook.id,
        targetId,
        value,
        notes
      );
      setMeasurements(updated);
    },
    [activeNotebook.id]
  );

  // Keyboard shortcuts (ignored when typing inside inputs/textareas/selects)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isTyping =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        target?.isContentEditable;

      if (e.key === 'Escape') {
        if (toolsModalOpen) {
          setToolsModalOpen(false);
        } else {
          handleClearSelection();
        }
        return;
      }

      if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;

      switch (e.key.toLowerCase()) {
        case '1':
          setViewMode('normal');
          break;
        case '2':
          setViewMode('xray');
          break;
        case '3':
          setViewMode('risk');
          break;
        case '4':
          setViewMode('testpoints');
          break;
        case 'm':
          setExplodeFactor(0);
          break;
        case 'n':
          setExplodeFactor(0.45);
          break;
        case 'e':
          setExplodeFactor(1);
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toolsModalOpen, handleClearSelection]);

  const selectedComponent = useMemo(
    () =>
      activeNotebook.components.find((c) => c.id === selectedComponentId) ??
      null,
    [activeNotebook.components, selectedComponentId]
  );

  const selectedTestPoint = useMemo(
    () =>
      activeNotebook.testPoints.find((tp) => tp.id === selectedTestPointId) ??
      null,
    [activeNotebook.testPoints, selectedTestPointId]
  );

  const criticalComponentCount = useMemo(
    () =>
      activeNotebook.components.filter((c) => c.riskLevel === 'critical')
        .length,
    [activeNotebook.components]
  );

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-950 text-slate-100">
      <TopHeader
        notebooks={notebooks}
        activeNotebook={activeNotebook}
        onSelectNotebook={handleSelectNotebook}
        onOpenBenchTools={() => handleOpenBenchTools('multimeter')}
      />

      {/* Main 3-Column Workbench */}
      <main className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <div
          className={`relative z-20 h-full shrink-0 transition-all duration-200 ${
            leftOpen ? 'w-[280px] xl:w-[300px]' : 'w-0 overflow-hidden'
          }`}
        >
          <LeftSidebar
            notebook={activeNotebook}
            activeTab={sidebarTab}
            onTabChange={setSidebarTab}
            selectedComponentId={selectedComponentId}
            onSelectComponent={handleSelectComponent}
            onFocusTestPoint={handleFocusTestPoint}
            checklistProgress={checklistProgress}
            onToggleChecklistStep={handleToggleChecklistStep}
            onResetChecklist={handleResetChecklist}
          />
        </div>

        {/* Center 3D Viewport */}
        <section className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
          {/* Left Collapse Toggle (anchored to viewport left edge) */}
          <button
            type="button"
            onClick={() => setLeftOpen((o) => !o)}
            className="absolute left-0 top-1/2 z-30 -translate-y-1/2 rounded-r-md border border-l-0 border-slate-700 bg-slate-900/90 px-0.5 py-3 text-slate-400 shadow-lg transition-colors hover:bg-slate-800 hover:text-cyan-300"
            title={leftOpen ? 'Recolher painel esquerdo' : 'Abrir painel esquerdo'}
            aria-label={leftOpen ? 'Recolher painel esquerdo' : 'Abrir painel esquerdo'}
          >
            {leftOpen ? (
              <ChevronLeft className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
          </button>

          {/* Right Collapse Toggle (anchored to viewport right edge) */}
          <button
            type="button"
            onClick={() => setRightOpen((o) => !o)}
            className="absolute right-0 top-1/2 z-30 -translate-y-1/2 rounded-l-md border border-r-0 border-slate-700 bg-slate-900/90 px-0.5 py-3 text-slate-400 shadow-lg transition-colors hover:bg-slate-800 hover:text-cyan-300"
            title={rightOpen ? 'Recolher inspetor' : 'Abrir inspetor'}
            aria-label={rightOpen ? 'Recolher inspetor' : 'Abrir inspetor'}
          >
            {rightOpen ? (
              <ChevronRight className="h-3.5 w-3.5" />
            ) : (
              <ChevronLeft className="h-3.5 w-3.5" />
            )}
          </button>

          <div className="relative min-h-0 flex-1">
            <NotebookCanvas
              notebook={activeNotebook}
              explodeFactor={explodeFactor}
              viewMode={viewMode}
              selectedComponentId={selectedComponentId}
              selectedTestPointId={selectedTestPointId}
              onSelectComponent={handleSelectComponent}
              onSelectTestPoint={handleSelectTestPoint}
              resetSignal={resetSignal}
            />

            {/* Compact Keyboard Hints */}
            <div className="pointer-events-none absolute right-3 top-3 hidden items-center gap-1.5 rounded-lg border border-slate-800/80 bg-slate-950/75 px-2.5 py-1 text-[10px] text-slate-400 backdrop-blur-sm md:flex">
              <SlidersHorizontal className="h-3 w-3 text-cyan-400" />
              <span>
                <kbd className="rounded bg-slate-800 px-1 py-px font-mono text-slate-200">
                  1–4
                </kbd>{' '}
                Modos
              </span>
              <span className="text-slate-700">•</span>
              <span>
                <kbd className="rounded bg-slate-800 px-1 py-px font-mono text-slate-200">
                  M/N/E
                </kbd>{' '}
                Explosão
              </span>
              <span className="text-slate-700">•</span>
              <span>
                <kbd className="rounded bg-slate-800 px-1 py-px font-mono text-slate-200">
                  Esc
                </kbd>{' '}
                Limpar
              </span>
            </div>
          </div>

          {/* Bottom Viewer Toolbar */}
          <div className="shrink-0 border-t border-slate-800 bg-slate-950/95">
            <ViewerToolbar
              explodeFactor={explodeFactor}
              onExplodeFactorChange={setExplodeFactor}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              onResetCamera={handleResetCamera}
              testPointCount={activeNotebook.testPoints.length}
              criticalComponentCount={criticalComponentCount}
            />
          </div>
        </section>

        {/* Right Inspector Panel */}
        <div
          className={`relative z-20 h-full shrink-0 transition-all duration-200 ${
            rightOpen ? 'w-[300px] xl:w-[320px]' : 'w-0 overflow-hidden'
          }`}
        >
          <ComponentInspectorPanel
            notebook={activeNotebook}
            selectedComponent={selectedComponent}
            selectedTestPoint={selectedTestPoint}
            measurements={measurements}
            onSaveMeasurement={handleSaveMeasurement}
            onClearSelection={handleClearSelection}
            onFocusTestPoint={handleFocusTestPoint}
            onSelectComponent={handleSelectComponent}
            onOpenBenchTools={handleOpenBenchTools}
          />
        </div>
      </main>

      <BenchToolsModal
        open={toolsModalOpen}
        onClose={() => setToolsModalOpen(false)}
        notebook={activeNotebook}
        activeTab={toolsModalTab}
        onTabChange={setToolsModalTab}
        onFocusTestPoint={handleFocusTestPoint}
      />
    </div>
  );
}
