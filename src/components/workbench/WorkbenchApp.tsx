'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Box,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Info,
  Layers,
  SlidersHorizontal,
  Stethoscope,
  Wrench,
} from 'lucide-react';
import { applyCalibrationOverrides, notebooks } from '@/lib/data';
import {
  loadCalibrationOverrides,
  loadChecklistProgress,
  loadMeasurementNotes,
  loadRemovedComponents,
  loadUiPreferences,
  resetCalibrationOverrides,
  resetChecklistProgress,
  resetRemovedComponents,
  saveCalibrationOverrides,
  saveRemovedComponents,
  saveUiPreferences,
  setMeasurementNote,
  toggleChecklistStep,
} from '@/lib/storage';
import type {
  AppExperienceMode,
  CalibrationOverridesMap,
  ChecklistProgressMap,
  ComponentCalibrationOverride,
  MeasurementNotesMap,
  StudioTheme,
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
import { CalibrationDrawer } from './CalibrationDrawer';
import { GuidedOverlay } from './GuidedOverlay';

function CanvasLoadingSkeleton() {
  return (
    <div className="studio-bg-light flex h-full w-full flex-col items-center justify-center gap-3 text-center">
      <div className="relative h-14 w-14">
        <div className="absolute inset-0 animate-ping rounded-xl border border-cyan-600/30" />
        <div className="flex h-full w-full items-center justify-center rounded-xl border border-cyan-600/40 bg-white/80 text-cyan-600 shadow-sm">
          <Layers className="h-6 w-6 animate-pulse" />
        </div>
      </div>
      <div>
        <p className="text-sm font-semibold tracking-wide text-slate-800">
          Preparando Estúdio 3D...
        </p>
        <p className="mt-0.5 font-mono text-xs text-slate-500">
          Carregando materiais e geometria procedural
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

type MobileDrawer = 'none' | 'left' | 'right';

export function WorkbenchApp() {
  const [activeNotebookId, setActiveNotebookId] = useState<string>(
    notebooks[0]?.id ?? 'asus-x550l'
  );
  const [experienceMode, setExperienceMode] =
    useState<AppExperienceMode>('guided');
  const [studioTheme, setStudioTheme] = useState<StudioTheme>('light');
  const [lidAngleDeg, setLidAngleDeg] = useState<number>(0);
  const [fanSpinEnabled, setFanSpinEnabled] = useState<boolean>(true);
  const [explodeFactor, setExplodeFactor] = useState<number>(0);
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
  const [mobileDrawer, setMobileDrawer] = useState<MobileDrawer>('none');

  const [toolsModalOpen, setToolsModalOpen] = useState<boolean>(false);
  const [toolsModalTab, setToolsModalTab] =
    useState<BenchToolsModalTab>('multimeter');
  const [calibrationOpen, setCalibrationOpen] = useState<boolean>(false);

  const [checklistProgress, setChecklistProgress] =
    useState<ChecklistProgressMap>({});
  const [measurements, setMeasurements] = useState<MeasurementNotesMap>({});
  const [removedComponentIds, setRemovedComponentIds] = useState<string[]>([]);
  const [calibrationOverridesByNotebook, setCalibrationOverridesByNotebook] =
    useState<Record<string, CalibrationOverridesMap>>({});

  const introActiveRef = useRef<boolean>(true);
  const introRafRef = useRef<number | null>(null);

  const cancelIntro = useCallback(() => {
    introActiveRef.current = false;
    if (introRafRef.current !== null) {
      cancelAnimationFrame(introRafRef.current);
      introRafRef.current = null;
    }
  }, []);

  // Initial smooth lid opening intro (0° -> 108° over ~1.8s)
  useEffect(() => {
    const startTime = performance.now();
    const durationMs = 1800;
    const targetDeg = 108;

    const tick = (now: number) => {
      if (!introActiveRef.current) return;
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      setLidAngleDeg(eased * targetDeg);
      if (t < 1) {
        introRafRef.current = requestAnimationFrame(tick);
      } else {
        introActiveRef.current = false;
        introRafRef.current = null;
      }
    };

    introRafRef.current = requestAnimationFrame(tick);
    return () => {
      if (introRafRef.current !== null) {
        cancelAnimationFrame(introRafRef.current);
        introRafRef.current = null;
      }
    };
  }, []);

  const baseNotebook = useMemo(
    () =>
      notebooks.find((nb) => nb.id === activeNotebookId) ?? notebooks[0],
    [activeNotebookId]
  );

  // Hydrate UI preferences and all calibration overrides once on client mount
  useEffect(() => {
    const prefs = loadUiPreferences();
    setStudioTheme(prefs.studioTheme);
    setExperienceMode(prefs.experienceMode);

    const initial: Record<string, CalibrationOverridesMap> = {};
    for (const nb of notebooks) {
      const saved = loadCalibrationOverrides(nb.id);
      if (Object.keys(saved).length > 0) {
        initial[nb.id] = saved;
      }
    }
    setCalibrationOverridesByNotebook(initial);
  }, []);

  // Hydrate per-notebook persisted state on mount / notebook change
  useEffect(() => {
    setChecklistProgress(loadChecklistProgress(baseNotebook.id));
    setMeasurements(loadMeasurementNotes(baseNotebook.id));
    setRemovedComponentIds(loadRemovedComponents(baseNotebook.id));
  }, [baseNotebook.id]);

  const activeOverrides = useMemo(
    () => calibrationOverridesByNotebook[baseNotebook.id] ?? {},
    [calibrationOverridesByNotebook, baseNotebook.id]
  );

  const activeNotebook = useMemo(
    () => applyCalibrationOverrides(baseNotebook, activeOverrides),
    [baseNotebook, activeOverrides]
  );

  const activeCalibrationCount = Object.keys(activeOverrides).length;

  const isMobileViewport = () =>
    typeof window !== 'undefined' && window.innerWidth < 1024;

  const handleSelectNotebook = useCallback(
    (id: string) => {
      cancelIntro();
      setActiveNotebookId(id);
      setSelectedComponentId(null);
      setSelectedTestPointId(null);
      setMobileDrawer('none');
      setResetSignal((s) => s + 1);

      const nextNb = notebooks.find((n) => n.id === id);
      const nextMax = nextNb?.hingeMaxAngleDeg ?? 135;
      setLidAngleDeg((curr) => (curr > nextMax ? nextMax : curr));
    },
    [cancelIntro]
  );

  const handleExperienceModeChange = useCallback(
    (mode: AppExperienceMode) => {
      cancelIntro();
      setExperienceMode(mode);
      saveUiPreferences({ experienceMode: mode });
      if (mode === 'guided') {
        setCalibrationOpen(false);
        setToolsModalOpen(false);
        setMobileDrawer('none');
        if (viewMode === 'testpoints' || viewMode === 'risk') {
          setViewMode('normal');
        }
        setSelectedTestPointId(null);
      }
    },
    [cancelIntro, viewMode]
  );

  const handleLidAngleChange = useCallback(
    (angle: number) => {
      cancelIntro();
      setLidAngleDeg(angle);
    },
    [cancelIntro]
  );

  const handleExplodePreset = useCallback(
    (value: number) => {
      cancelIntro();
      setExplodeFactor(value);
      if (value >= 0.45) {
        setLidAngleDeg((curr) => (curr < 75 || curr > 180 ? 110 : curr));
      }
    },
    [cancelIntro]
  );

  const handleSelectComponent = useCallback(
    (id: string | null) => {
      if (id) cancelIntro();
      setSelectedComponentId(id);
      if (id) {
        setSelectedTestPointId(null);
        setRightOpen(true);
        if (experienceMode === 'technical' && isMobileViewport()) {
          setMobileDrawer((prev) => (prev === 'left' ? 'none' : 'right'));
        }
      }
    },
    [cancelIntro, experienceMode]
  );

  const handleSelectTestPoint = useCallback(
    (id: string | null) => {
      if (id) cancelIntro();
      setSelectedTestPointId(id);
      if (id) {
        setSelectedComponentId(null);
        setRightOpen(true);
        if (experienceMode === 'technical' && isMobileViewport()) {
          setMobileDrawer('right');
        }
      }
    },
    [cancelIntro, experienceMode]
  );

  const handleFocusTestPoint = useCallback(
    (testPointId: string) => {
      cancelIntro();
      setExperienceMode('technical');
      setViewMode('testpoints');
      setSelectedComponentId(null);
      setSelectedTestPointId(testPointId);
      setRightOpen(true);
      if (isMobileViewport()) {
        setMobileDrawer('none');
      }
    },
    [cancelIntro]
  );

  const handleClearSelection = useCallback(() => {
    setSelectedComponentId(null);
    setSelectedTestPointId(null);
  }, []);

  const handleResetCamera = useCallback(() => {
    cancelIntro();
    setResetSignal((s) => s + 1);
  }, [cancelIntro]);

  const handleOpenBenchTools = useCallback((tab?: BenchToolsModalTab) => {
    if (tab) setToolsModalTab(tab);
    setMobileDrawer('none');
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

  const handleToggleRemoveComponent = useCallback(
    (componentId: string) => {
      cancelIntro();
      setRemovedComponentIds((prev) => {
        const exists = prev.includes(componentId);
        const next = exists
          ? prev.filter((id) => id !== componentId)
          : [...prev, componentId];
        saveRemovedComponents(activeNotebook.id, next);
        return next;
      });
      if (experienceMode === 'technical' && isMobileViewport()) {
        setMobileDrawer('none');
      }
    },
    [activeNotebook.id, cancelIntro, experienceMode]
  );

  const handleRestoreAllComponents = useCallback(() => {
    resetRemovedComponents(activeNotebook.id);
    setRemovedComponentIds([]);
  }, [activeNotebook.id]);

  const handleUpdateCalibrationOverride = useCallback(
    (componentId: string, patch: ComponentCalibrationOverride) => {
      setCalibrationOverridesByNotebook((prev) => {
        const nbOverrides = prev[baseNotebook.id] ?? {};
        const nextCompOverride: ComponentCalibrationOverride = {
          ...(nbOverrides[componentId] ?? {}),
          ...patch,
        };
        const nextNbOverrides: CalibrationOverridesMap = {
          ...nbOverrides,
          [componentId]: nextCompOverride,
        };
        saveCalibrationOverrides(baseNotebook.id, nextNbOverrides);
        return {
          ...prev,
          [baseNotebook.id]: nextNbOverrides,
        };
      });
    },
    [baseNotebook.id]
  );

  const handleResetComponentCalibration = useCallback(
    (componentId: string) => {
      setCalibrationOverridesByNotebook((prev) => {
        const nbOverrides = { ...(prev[baseNotebook.id] ?? {}) };
        delete nbOverrides[componentId];
        saveCalibrationOverrides(baseNotebook.id, nbOverrides);
        return {
          ...prev,
          [baseNotebook.id]: nbOverrides,
        };
      });
    },
    [baseNotebook.id]
  );

  const handleResetNotebookCalibration = useCallback(() => {
    resetCalibrationOverrides(baseNotebook.id);
    setCalibrationOverridesByNotebook((prev) => {
      const next = { ...prev };
      delete next[baseNotebook.id];
      return next;
    });
  }, [baseNotebook.id]);

  const handleOpenCalibrationForComponent = useCallback(
    (componentId: string) => {
      setSelectedComponentId(componentId);
      setSelectedTestPointId(null);
      setMobileDrawer('none');
      setCalibrationOpen(true);
    },
    []
  );

  const handleSwitchToTechnicalWithComponent = useCallback(
    (componentId: string) => {
      cancelIntro();
      setExperienceMode('technical');
      saveUiPreferences({ experienceMode: 'technical' });
      setSelectedComponentId(componentId);
      setSelectedTestPointId(null);
      setRightOpen(true);
      if (isMobileViewport()) {
        setMobileDrawer('right');
      }
    },
    [cancelIntro]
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
        } else if (calibrationOpen) {
          setCalibrationOpen(false);
        } else if (mobileDrawer !== 'none') {
          setMobileDrawer('none');
        } else {
          handleClearSelection();
        }
        return;
      }

      if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;

      switch (e.key.toLowerCase()) {
        case '1':
          if (experienceMode === 'technical') setViewMode('normal');
          break;
        case '2':
          if (experienceMode === 'technical') setViewMode('xray');
          break;
        case '3':
          if (experienceMode === 'technical') setViewMode('risk');
          break;
        case '4':
          if (experienceMode === 'technical') setViewMode('testpoints');
          break;
        case 'm':
          handleExplodePreset(0);
          break;
        case 'n':
          handleExplodePreset(0.45);
          break;
        case 'e':
          handleExplodePreset(1);
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    toolsModalOpen,
    calibrationOpen,
    mobileDrawer,
    experienceMode,
    handleClearSelection,
    handleExplodePreset,
  ]);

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

  const hasActiveSelection = Boolean(selectedComponent || selectedTestPoint);

  const openMobileLeftTab = (tab: LeftSidebarTab) => {
    setSidebarTab(tab);
    setMobileDrawer((prev) =>
      prev === 'left' && sidebarTab === tab ? 'none' : 'left'
    );
  };

  const isGuided = experienceMode === 'guided';
  const rootBgClass = isGuided
    ? studioTheme === 'light'
      ? 'studio-bg-light text-slate-900'
      : 'studio-bg-dark text-slate-100'
    : 'bg-slate-950 text-slate-100';

  return (
    <div
      className={`flex h-dvh w-screen flex-col overflow-hidden transition-colors duration-300 ${rootBgClass}`}
    >
      {/* Technical Mode Header */}
      {!isGuided && (
        <TopHeader
          notebooks={notebooks}
          activeNotebook={activeNotebook}
          onSelectNotebook={handleSelectNotebook}
          onOpenBenchTools={() => handleOpenBenchTools('multimeter')}
          calibrationOpen={calibrationOpen}
          onToggleCalibration={() => setCalibrationOpen((o) => !o)}
          calibrationCount={activeCalibrationCount}
          experienceMode={experienceMode}
          onExperienceModeChange={handleExperienceModeChange}
        />
      )}

      {/* Main Area (Canvas stays mounted across Guided <-> Technical switches!) */}
      <main className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Desktop Left Sidebar (Technical only) */}
        {!isGuided && (
          <div
            className={`relative z-20 hidden h-full shrink-0 transition-all duration-200 lg:block ${
              leftOpen ? 'w-[290px] xl:w-[310px]' : 'w-0 overflow-hidden'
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
              removedComponentIds={removedComponentIds}
              onToggleRemoveComponent={handleToggleRemoveComponent}
              onRestoreAllComponents={handleRestoreAllComponents}
            />
          </div>
        )}

        {/* Center 3D Viewport */}
        <section className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
          {/* Desktop Left/Right Collapse Toggles (Technical only) */}
          {!isGuided && (
            <>
              <button
                type="button"
                onClick={() => setLeftOpen((o) => !o)}
                className="absolute left-0 top-1/2 z-30 hidden -translate-y-1/2 rounded-r-md border border-l-0 border-slate-700 bg-slate-900/90 px-0.5 py-3 text-slate-400 shadow-lg transition-colors hover:bg-slate-800 hover:text-cyan-300 lg:block"
                title={
                  leftOpen ? 'Recolher painel esquerdo' : 'Abrir painel esquerdo'
                }
                aria-label={
                  leftOpen ? 'Recolher painel esquerdo' : 'Abrir painel esquerdo'
                }
              >
                {leftOpen ? (
                  <ChevronLeft className="h-3.5 w-3.5" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setRightOpen((o) => !o)}
                className="absolute right-0 top-1/2 z-30 hidden -translate-y-1/2 rounded-l-md border border-r-0 border-slate-700 bg-slate-900/90 px-0.5 py-3 text-slate-400 shadow-lg transition-colors hover:bg-slate-800 hover:text-cyan-300 lg:block"
                title={rightOpen ? 'Recolher inspetor' : 'Abrir inspetor'}
                aria-label={rightOpen ? 'Recolher inspetor' : 'Abrir inspetor'}
              >
                {rightOpen ? (
                  <ChevronRight className="h-3.5 w-3.5" />
                ) : (
                  <ChevronLeft className="h-3.5 w-3.5" />
                )}
              </button>
            </>
          )}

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
              removedComponentIds={removedComponentIds}
              experienceMode={experienceMode}
              studioTheme={isGuided ? studioTheme : 'dark'}
              lidAngleDeg={lidAngleDeg}
              fanSpinEnabled={fanSpinEnabled}
              onUserCameraInteract={cancelIntro}
            />

            {/* Compact Keyboard Hints (Technical Desktop only) */}
            {!isGuided && (
              <div className="pointer-events-none absolute right-3 top-3 hidden items-center gap-1.5 rounded-lg border border-slate-800/80 bg-slate-950/75 px-2.5 py-1 text-[10px] text-slate-400 backdrop-blur-sm lg:flex">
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
            )}
          </div>

          {/* Bottom Viewer Toolbar (Technical only) */}
          {!isGuided && (
            <div className="shrink-0 border-t border-slate-800 bg-slate-950/95">
              <ViewerToolbar
                explodeFactor={explodeFactor}
                onExplodeFactorChange={(v) => {
                  cancelIntro();
                  setExplodeFactor(v);
                }}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                onResetCamera={handleResetCamera}
                testPointCount={activeNotebook.testPoints.length}
                criticalComponentCount={criticalComponentCount}
                removedCount={removedComponentIds.length}
                onRestoreAllComponents={handleRestoreAllComponents}
              />
            </div>
          )}
        </section>

        {/* Desktop Right Inspector Panel (Technical only) */}
        {!isGuided && (
          <div
            className={`relative z-20 hidden h-full shrink-0 transition-all duration-200 lg:block ${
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
              removedComponentIds={removedComponentIds}
              onToggleRemoveComponent={handleToggleRemoveComponent}
              onCalibrateComponent={handleOpenCalibrationForComponent}
            />
          </div>
        )}

        {/* Mobile / Tablet Slide-Over Drawers (Technical only, < lg) */}
        {!isGuided && mobileDrawer !== 'none' && (
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] lg:hidden"
            onClick={() => setMobileDrawer('none')}
          />
        )}

        {!isGuided && mobileDrawer === 'left' && (
          <div className="animate-slide-in-left fixed inset-y-0 left-0 z-50 w-[min(360px,90vw)] shadow-2xl shadow-black/80 lg:hidden">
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
              removedComponentIds={removedComponentIds}
              onToggleRemoveComponent={handleToggleRemoveComponent}
              onRestoreAllComponents={handleRestoreAllComponents}
              onCloseMobile={() => setMobileDrawer('none')}
            />
          </div>
        )}

        {!isGuided && mobileDrawer === 'right' && (
          <div className="animate-slide-in-right fixed inset-y-0 right-0 z-50 w-[min(360px,90vw)] shadow-2xl shadow-black/80 lg:hidden">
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
              removedComponentIds={removedComponentIds}
              onToggleRemoveComponent={handleToggleRemoveComponent}
              onCalibrateComponent={handleOpenCalibrationForComponent}
              onCloseMobile={() => setMobileDrawer('none')}
            />
          </div>
        )}
      </main>

      {/* Guided Mode Apple Glassmorphism Overlay */}
      {isGuided && (
        <GuidedOverlay
          notebooks={notebooks}
          activeNotebook={activeNotebook}
          onSelectNotebook={handleSelectNotebook}
          experienceMode={experienceMode}
          onExperienceModeChange={handleExperienceModeChange}
          studioTheme={studioTheme}
          onToggleTheme={() =>
            setStudioTheme((t) => {
              const next = t === 'dark' ? 'light' : 'dark';
              saveUiPreferences({ studioTheme: next });
              return next;
            })
          }
          lidAngleDeg={lidAngleDeg}
          onLidAngleChange={handleLidAngleChange}
          explodeFactor={explodeFactor}
          onExplodeFactorChange={(v) => {
            cancelIntro();
            setExplodeFactor(v);
          }}
          onExplodePreset={handleExplodePreset}
          viewMode={viewMode}
          onToggleXray={() =>
            setViewMode((v) => (v === 'xray' ? 'normal' : 'xray'))
          }
          fanSpinEnabled={fanSpinEnabled}
          onToggleFanSpin={() => setFanSpinEnabled((s) => !s)}
          removedCount={removedComponentIds.length}
          removedComponentIds={removedComponentIds}
          onToggleRemoveComponent={handleToggleRemoveComponent}
          onRestoreAllComponents={handleRestoreAllComponents}
          onResetCamera={handleResetCamera}
          selectedComponent={selectedComponent}
          onSelectComponent={handleSelectComponent}
          onClearSelection={handleClearSelection}
          onSwitchToTechnicalWithComponent={handleSwitchToTechnicalWithComponent}
        />
      )}

      {/* Mobile / Tablet Bottom Navigation Dock (Technical only, < lg) */}
      {!isGuided && (
        <nav
          aria-label="Navegação da bancada"
          className="pb-safe z-30 grid shrink-0 grid-cols-6 border-t border-slate-800 bg-slate-950/95 backdrop-blur-md lg:hidden"
        >
          <button
            type="button"
            onClick={() => setMobileDrawer('none')}
            className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-medium transition-colors ${
              mobileDrawer === 'none' && !toolsModalOpen
                ? 'text-cyan-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Box className="h-4.5 w-4.5" />
            <span>3D</span>
          </button>

          <button
            type="button"
            onClick={() => openMobileLeftTab('parts')}
            className={`relative flex min-h-[54px] flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-medium transition-colors ${
              mobileDrawer === 'left' && sidebarTab === 'parts'
                ? 'text-cyan-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="h-4.5 w-4.5" />
            <span>Peças</span>
            {removedComponentIds.length > 0 && (
              <span className="absolute right-2 top-1.5 rounded-full bg-amber-500 px-1 text-[9px] font-bold leading-tight text-slate-950">
                {removedComponentIds.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => openMobileLeftTab('checklist')}
            className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-medium transition-colors ${
              mobileDrawer === 'left' && sidebarTab === 'checklist'
                ? 'text-cyan-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CheckSquare className="h-4.5 w-4.5" />
            <span>Checklist</span>
          </button>

          <button
            type="button"
            onClick={() => openMobileLeftTab('diagnostics')}
            className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-medium transition-colors ${
              mobileDrawer === 'left' && sidebarTab === 'diagnostics'
                ? 'text-cyan-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Stethoscope className="h-4.5 w-4.5" />
            <span>Diagnóst.</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setMobileDrawer((prev) => (prev === 'right' ? 'none' : 'right'))
            }
            className={`relative flex min-h-[54px] flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-medium transition-colors ${
              mobileDrawer === 'right'
                ? 'text-cyan-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Info className="h-4.5 w-4.5" />
            <span>Inspeção</span>
            {hasActiveSelection && (
              <span className="absolute right-3 top-2 h-2 w-2 rounded-full bg-cyan-400" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleOpenBenchTools('multimeter')}
            className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-medium transition-colors ${
              toolsModalOpen
                ? 'text-cyan-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Wrench className="h-4.5 w-4.5" />
            <span>Ferram.</span>
          </button>
        </nav>
      )}

      <BenchToolsModal
        open={toolsModalOpen}
        onClose={() => setToolsModalOpen(false)}
        notebook={activeNotebook}
        activeTab={toolsModalTab}
        onTabChange={setToolsModalTab}
        onFocusTestPoint={handleFocusTestPoint}
      />

      <CalibrationDrawer
        open={calibrationOpen}
        onClose={() => setCalibrationOpen(false)}
        baseNotebook={baseNotebook}
        calibratedNotebook={activeNotebook}
        selectedComponentId={selectedComponentId}
        onSelectComponent={(id) => {
          setSelectedComponentId(id);
          setSelectedTestPointId(null);
        }}
        overrides={activeOverrides}
        allOverridesByNotebook={calibrationOverridesByNotebook}
        onUpdateOverride={handleUpdateCalibrationOverride}
        onResetComponent={handleResetComponentCalibration}
        onResetNotebook={handleResetNotebookCalibration}
      />
    </div>
  );
}
