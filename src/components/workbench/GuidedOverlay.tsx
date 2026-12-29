'use client';

import { useEffect, useState } from 'react';
import {
  Fan,
  Moon,
  PackageMinus,
  RotateCcw,
  ScanEye,
  ShieldAlert,
  Sparkles,
  Sun,
  Wrench,
  X,
  ArrowRight,
  CheckCircle2,
  Lock,
  Layers,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  AppExperienceMode,
  NotebookComponent,
  NotebookModel,
  StudioTheme,
  ViewMode,
} from '@/types/notebook';
import { getFriendlyFallback } from '@/lib/data';

interface GuidedOverlayProps {
  notebooks: NotebookModel[];
  activeNotebook: NotebookModel;
  onSelectNotebook: (id: string) => void;
  experienceMode: AppExperienceMode;
  onExperienceModeChange: (mode: AppExperienceMode) => void;
  studioTheme: StudioTheme;
  onToggleTheme: () => void;
  lidAngleDeg: number;
  onLidAngleChange: (angle: number) => void;
  explodeFactor: number;
  onExplodeFactorChange: (value: number) => void;
  onExplodePreset: (value: number) => void;
  viewMode: ViewMode;
  onToggleXray: () => void;
  fanSpinEnabled: boolean;
  onToggleFanSpin: () => void;
  removedCount: number;
  removedComponentIds: string[];
  onToggleRemoveComponent: (componentId: string) => void;
  onRestoreAllComponents: () => void;
  onResetCamera: () => void;
  selectedComponent: NotebookComponent | null;
  onSelectComponent: (id: string) => void;
  onClearSelection: () => void;
  onSwitchToTechnicalWithComponent: (componentId: string) => void;
}

const SHORT_NAMES: Record<string, string> = {
  'asus-x550l': 'Asus X550L',
  'dell-inspiron-5558': 'Dell 5558',
  'lenovo-g450': 'Lenovo G450',
  'hp-elitebook-x360-1030-g3': 'HP x360',
};

export function GuidedOverlay({
  notebooks,
  activeNotebook,
  onSelectNotebook,
  experienceMode,
  onExperienceModeChange,
  studioTheme,
  onToggleTheme,
  lidAngleDeg,
  onLidAngleChange,
  explodeFactor,
  onExplodeFactorChange,
  onExplodePreset,
  viewMode,
  onToggleXray,
  fanSpinEnabled,
  onToggleFanSpin,
  removedCount,
  removedComponentIds,
  onToggleRemoveComponent,
  onRestoreAllComponents,
  onResetCamera,
  selectedComponent,
  onSelectComponent,
  onClearSelection,
  onSwitchToTechnicalWithComponent,
}: GuidedOverlayProps) {
  const [partsOpen, setPartsOpen] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [showTouchHint, setShowTouchHint] = useState(true);

  // Auto-fade mobile touch hint after ~3.2s
  useEffect(() => {
    const timer = window.setTimeout(() => setShowTouchHint(false), 3200);
    return () => window.clearTimeout(timer);
  }, []);

  const isLight = studioTheme === 'light';
  const glass = isLight ? 'glass-surface-light' : 'glass-surface';
  const maxLidAngle = activeNotebook.hingeMaxAngleDeg ?? 135;
  const isTabletMode = lidAngleDeg > 180;
  const isXray = viewMode === 'xray';

  const friendly = selectedComponent
    ? selectedComponent.friendly ?? getFriendlyFallback(selectedComponent)
    : null;
  const isSelectedRemoved = selectedComponent
    ? removedComponentIds.includes(selectedComponent.id)
    : false;

  const textPrimary = isLight ? 'text-slate-900' : 'text-slate-100';
  const textSecondary = isLight ? 'text-slate-600' : 'text-slate-400';
  const subtleBorder = isLight ? 'border-slate-900/12' : 'border-white/12';
  const pillIdle = isLight
    ? 'text-slate-700 hover:bg-slate-900/6 hover:text-slate-950'
    : 'text-slate-300 hover:bg-white/10 hover:text-white';
  const pillActive = isLight
    ? 'bg-slate-900 text-white shadow-sm'
    : 'bg-white text-slate-950 shadow-sm';

  const openPartsPicker = () => {
    setControlsOpen(false);
    setPartsOpen((v) => !v);
  };

  const openControlsPopover = () => {
    setPartsOpen(false);
    setControlsOpen((v) => !v);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between">
      {/* Floating Top Bar (2 clean unclipped rows on < sm, single sleek bar on sm+) */}
      <div className="pt-safe flex flex-col gap-2 px-3 pt-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:pt-4">
        {/* Row 1 on mobile: Brand | Mode Switch | Theme Toggle */}
        <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:contents">
          <div
            className={`pointer-events-auto flex min-h-[40px] shrink-0 items-center gap-2 rounded-full px-3 py-1.5 sm:order-1 ${glass}`}
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-600 dark:text-cyan-400">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <span className={`text-[13px] font-bold tracking-tight ${textPrimary}`}>
              Bancada <span className="text-cyan-500">3D</span>
            </span>
          </div>

          <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:order-3">
            <div
              className={`flex min-h-[40px] items-center rounded-full p-0.5 ${glass}`}
              role="group"
              aria-label="Modo de experiência"
            >
              <button
                type="button"
                onClick={() => onExperienceModeChange('guided')}
                className={`min-h-[34px] rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                  experienceMode === 'guided' ? pillActive : pillIdle
                }`}
              >
                Guiado
              </button>
              <button
                type="button"
                onClick={() => onExperienceModeChange('technical')}
                className={`min-h-[34px] rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                  experienceMode === 'technical' ? pillActive : pillIdle
                }`}
              >
                Técnico
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all ${glass} ${pillIdle}`}
              title={isLight ? 'Mudar para tema escuro' : 'Mudar para tema claro'}
              aria-label={
                isLight ? 'Mudar para tema escuro' : 'Mudar para tema claro'
              }
            >
              {isLight ? (
                <Moon className="h-4.5 w-4.5" />
              ) : (
                <Sun className="h-4.5 w-4.5 text-amber-300" />
              )}
            </button>
          </div>
        </div>

        {/* Row 2 on mobile: Horizontal scrollable notebook pills */}
        <nav
          aria-label="Selecionar notebook"
          className={`no-scrollbar pointer-events-auto flex w-full items-center gap-1 overflow-x-auto rounded-full p-1 sm:order-2 sm:w-auto ${glass}`}
        >
          {notebooks.map((nb) => {
            const active = nb.id === activeNotebook.id;
            const shortName = SHORT_NAMES[nb.id] ?? nb.name;
            return (
              <button
                key={nb.id}
                type="button"
                onClick={() => {
                  onSelectNotebook(nb.id);
                  setPartsOpen(false);
                  setControlsOpen(false);
                }}
                className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold transition-all sm:min-h-[36px] sm:py-1.5 ${
                  active ? pillActive : pillIdle
                }`}
              >
                {shortName}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Quick Peças Picker Sheet (Extra B) */}
      {partsOpen && (
        <>
          <div
            className="pointer-events-auto fixed inset-0 z-30 bg-black/25 backdrop-blur-[1px]"
            onClick={() => setPartsOpen(false)}
          />
          <aside
            aria-label="Lista rápida de peças"
            className={`animate-slide-up pointer-events-auto fixed inset-x-3 bottom-[84px] z-40 flex max-h-[60dvh] flex-col overflow-hidden rounded-2xl shadow-2xl sm:inset-x-auto sm:left-5 sm:bottom-[92px] sm:w-[340px] ${glass}`}
          >
            <div className={`flex shrink-0 items-center justify-between border-b px-4 py-3 ${subtleBorder}`}>
              <div>
                <h2 className={`text-sm font-bold ${textPrimary}`}>
                  Peças — {SHORT_NAMES[activeNotebook.id] ?? activeNotebook.name}
                </h2>
                <p className={`text-xs ${textSecondary}`}>
                  Toque para focar em 3D
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPartsOpen(false)}
                className={`flex h-9 w-9 items-center justify-center rounded-full border ${subtleBorder} ${pillIdle}`}
                aria-label="Fechar lista de peças"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 space-y-1.5 overflow-y-auto p-3">
              {activeNotebook.components.map((comp) => {
                const isSelected = selectedComponent?.id === comp.id;
                const isRemoved = removedComponentIds.includes(comp.id);
                return (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => {
                      onSelectComponent(comp.id);
                      setPartsOpen(false);
                    }}
                    className={`flex min-h-[46px] w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-all ${
                      isSelected
                        ? isLight
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-cyan-400 bg-cyan-500/20 text-white'
                        : isLight
                        ? 'border-slate-900/10 bg-white/60 text-slate-900 hover:bg-white'
                        : 'border-white/10 bg-white/5 text-slate-100 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                          comp.upgradeable ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                        title={
                          comp.upgradeable
                            ? 'Pode trocar ou melhorar'
                            : 'Peça fixa'
                        }
                      />
                      <span
                        className={`truncate text-[13px] font-medium ${
                          isRemoved ? 'line-through opacity-60' : ''
                        }`}
                      >
                        {comp.name}
                      </span>
                    </div>
                    {isRemoved && (
                      <span className="shrink-0 rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-semibold text-amber-500">
                        Removida
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>
        </>
      )}

      {/* Mobile Compact Ajustes Popover */}
      {controlsOpen && (
        <>
          <div
            className="pointer-events-auto fixed inset-0 z-30 bg-black/20 md:hidden"
            onClick={() => setControlsOpen(false)}
          />
          <div
            className={`animate-slide-up pointer-events-auto fixed inset-x-3 bottom-[84px] z-40 space-y-4 rounded-2xl p-4 shadow-2xl md:hidden ${glass}`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-sm font-bold ${textPrimary}`}>
                Ajustes da Visualização
              </span>
              <button
                type="button"
                onClick={() => setControlsOpen(false)}
                className={`flex h-9 w-9 items-center justify-center rounded-full border ${subtleBorder} ${pillIdle}`}
                aria-label="Fechar ajustes"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className={`text-xs font-semibold uppercase tracking-wider ${textSecondary}`}>
                  Abrir tela
                </span>
                <div className="flex items-center gap-1.5">
                  {isTabletMode && (
                    <span className="rounded-full bg-cyan-500/20 px-2 py-0.5 text-xs font-bold text-cyan-600 dark:text-cyan-300">
                      Modo Tablet
                    </span>
                  )}
                  <span className={`font-mono text-sm font-bold ${textPrimary}`}>
                    {Math.round(lidAngleDeg)}°
                  </span>
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={maxLidAngle}
                step={1}
                value={Math.min(maxLidAngle, Math.max(0, Math.round(lidAngleDeg)))}
                onChange={(e) => onLidAngleChange(Number(e.target.value))}
                className="bench-slider w-full"
                aria-label="Abrir tela"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className={`text-xs font-semibold uppercase tracking-wider ${textSecondary}`}>
                  Explodir camadas
                </span>
                <span className={`font-mono text-sm font-bold ${textPrimary}`}>
                  {Math.round(explodeFactor * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={explodeFactor}
                onChange={(e) => onExplodeFactorChange(Number(e.target.value))}
                className="bench-slider w-full"
                aria-label="Explodir camadas"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={onToggleFanSpin}
                className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                  fanSpinEnabled
                    ? 'border-cyan-500/50 bg-cyan-500/20 text-cyan-600 dark:text-cyan-300'
                    : `${subtleBorder} ${pillIdle}`
                }`}
              >
                <Fan
                  className={`h-4 w-4 ${fanSpinEnabled ? 'animate-spin' : ''}`}
                  style={{ animationDuration: '3s' }}
                />
                Ventoinha
              </button>

              <button
                type="button"
                onClick={onToggleXray}
                className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                  isXray
                    ? 'border-cyan-500/50 bg-cyan-500/20 text-cyan-600 dark:text-cyan-300'
                    : `${subtleBorder} ${pillIdle}`
                }`}
              >
                <ScanEye className="h-4 w-4" />
                Raio-X
              </button>

              <button
                type="button"
                onClick={() => {
                  onResetCamera();
                  setControlsOpen(false);
                }}
                className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-colors ${subtleBorder} ${pillIdle}`}
              >
                <RotateCcw className="h-4 w-4" />
                Câmera
              </button>
            </div>

            {removedCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  onRestoreAllComponents();
                  setControlsOpen(false);
                }}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/50 bg-emerald-500/15 text-[13px] font-bold text-emerald-600 dark:text-emerald-300"
              >
                <RotateCcw className="h-4 w-4" />
                Restaurar todas as peças ({removedCount})
              </button>
            )}
          </div>
        </>
      )}

      {/* Friendly Component Card (when a part is selected) */}
      {selectedComponent && friendly && !partsOpen && !controlsOpen && (
        <aside
          aria-label="Guia da peça selecionada"
          className={`animate-slide-up lg:animate-slide-in-right pointer-events-auto fixed inset-x-3 bottom-[88px] z-30 max-h-[54dvh] overflow-y-auto rounded-2xl p-4 sm:inset-x-auto sm:right-5 sm:top-24 sm:bottom-auto sm:w-[360px] sm:max-h-[calc(100dvh-13rem)] ${glass}`}
        >
          {/* Mobile grab handle */}
          <div className="mb-2 flex justify-center sm:hidden">
            <span className={`h-1 w-10 rounded-full ${isLight ? 'bg-slate-900/20' : 'bg-white/25'}`} />
          </div>

          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                {selectedComponent.upgradeable ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Pode trocar / melhorar
                  </span>
                ) : (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      isLight
                        ? 'border-slate-900/15 bg-slate-900/5 text-slate-700'
                        : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                    }`}
                  >
                    <Lock className="h-3.5 w-3.5" />
                    Peça fixa na placa
                  </span>
                )}
                {isSelectedRemoved && (
                  <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-bold text-amber-600 dark:text-amber-300">
                    Removida
                  </span>
                )}
              </div>
              <h2 className={`text-base font-bold leading-snug ${textPrimary}`}>
                {selectedComponent.name}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClearSelection}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${subtleBorder} ${pillIdle}`}
              aria-label="Fechar cartão"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 space-y-3">
            <div className={`border-t pt-2.5 ${subtleBorder}`}>
              <p className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                Para que serve
              </p>
              <p className={`mt-1 text-sm leading-relaxed ${textPrimary}`}>
                {friendly.whatItDoes}
              </p>
            </div>

            <div className={`border-t pt-2.5 ${subtleBorder}`}>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Posso trocar ou melhorar?
              </p>
              <p className={`mt-1 text-sm leading-relaxed ${textPrimary}`}>
                {friendly.upgradeText}
              </p>
            </div>

            <div className={`border-t pt-2.5 ${subtleBorder}`}>
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                <ShieldAlert className="h-3.5 w-3.5" />
                Cuidado ao mexer
              </p>
              <p className={`mt-1 text-sm leading-relaxed ${textSecondary}`}>
                {friendly.careTip}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onToggleRemoveComponent(selectedComponent.id)}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-[13px] font-semibold transition-all ${
                isSelectedRemoved
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 dark:text-emerald-300'
                  : 'border-rose-500/40 bg-rose-500/15 text-rose-600 hover:bg-rose-500/25 dark:text-rose-300'
              }`}
            >
              {isSelectedRemoved ? (
                <>
                  <RotateCcw className="h-4 w-4" />
                  Reinstalar
                </>
              ) : (
                <>
                  <PackageMinus className="h-4 w-4" />
                  Remover
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                onSwitchToTechnicalWithComponent(selectedComponent.id)
              }
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-[13px] font-semibold transition-all ${
                isLight
                  ? 'border-slate-900/15 bg-slate-900/8 text-slate-900 hover:bg-slate-900 hover:text-white'
                  : 'border-white/15 bg-white/10 text-white hover:bg-white hover:text-slate-950'
              }`}
            >
              <Wrench className="h-4 w-4" />
              <span>Técnico</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </aside>
      )}

      {/* Bottom Dock Area */}
      <div className="pb-safe flex flex-col items-center gap-2 px-3 pb-3 sm:px-5 sm:pb-4">
        {/* Auto-fading mobile touch hint (Extra C) */}
        {!selectedComponent && !partsOpen && !controlsOpen && (
          <>
            <p
              className={`pointer-events-none rounded-full px-3.5 py-1.5 text-xs font-medium transition-opacity duration-700 md:hidden ${glass} ${textSecondary} ${
                showTouchHint ? 'opacity-100' : 'opacity-0'
              }`}
            >
              Arraste para girar · Pinça para zoom
            </p>
            <p
              className={`pointer-events-none hidden rounded-full px-3.5 py-1.5 text-xs font-medium md:block ${glass} ${textSecondary}`}
            >
              Clique em qualquer peça para saber para que serve
            </p>
          </>
        )}

        {/* Compact Mobile Bottom Dock (< md) */}
        <div
          className={`pointer-events-auto flex w-full items-center justify-between gap-1 rounded-2xl p-1.5 md:hidden ${glass}`}
        >
          <div className="flex flex-1 items-center gap-1">
            {[
              { label: 'Montado', value: 0 },
              { label: 'Por dentro', value: 0.45 },
              { label: 'Explodido', value: 1 },
            ].map((preset) => {
              const isActive = Math.abs(explodeFactor - preset.value) < 0.04;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => onExplodePreset(preset.value)}
                  className={`min-h-[42px] flex-1 whitespace-nowrap rounded-xl px-1.5 text-xs font-semibold transition-all ${
                    isActive ? pillActive : pillIdle
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={openPartsPicker}
            className={`relative flex min-h-[42px] shrink-0 items-center justify-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition-all ${
              partsOpen ? pillActive : `${subtleBorder} ${pillIdle}`
            }`}
            aria-label="Abrir lista de peças"
          >
            <Layers className="h-4 w-4" />
            <span className="hidden min-[400px]:inline">Peças</span>
          </button>

          <button
            type="button"
            onClick={openControlsPopover}
            className={`relative flex min-h-[42px] shrink-0 items-center justify-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition-all ${
              controlsOpen ? pillActive : `${subtleBorder} ${pillIdle}`
            }`}
            aria-label="Abrir ajustes"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {removedCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-slate-950">
                {removedCount}
              </span>
            )}
          </button>
        </div>

        {/* Full Desktop / Tablet Floating Glass Dock (md+) */}
        <div
          className={`pointer-events-auto hidden w-full max-w-5xl items-center gap-4 rounded-full px-4 py-2 md:flex ${glass}`}
        >
          {/* Lid Angle Slider */}
          <div className="flex flex-1 items-center gap-2">
            <span
              className={`shrink-0 text-xs font-semibold uppercase tracking-wider ${textSecondary}`}
            >
              Tela
            </span>
            <input
              type="range"
              min={0}
              max={maxLidAngle}
              step={1}
              value={Math.min(maxLidAngle, Math.max(0, Math.round(lidAngleDeg)))}
              onChange={(e) => onLidAngleChange(Number(e.target.value))}
              className="bench-slider flex-1"
              aria-label="Abrir tela"
            />
            <span
              className={`w-11 shrink-0 text-right font-mono text-xs font-bold ${textPrimary}`}
            >
              {Math.round(lidAngleDeg)}°
            </span>
            {isTabletMode && (
              <span className="shrink-0 rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-cyan-500">
                Tablet
              </span>
            )}
          </div>

          <div
            className={`h-5 w-px ${
              isLight ? 'bg-slate-900/15' : 'bg-white/15'
            }`}
          />

          {/* Explode Slider + Quick Chips */}
          <div className="flex flex-1 items-center gap-2">
            <span
              className={`shrink-0 text-xs font-semibold uppercase tracking-wider ${textSecondary}`}
            >
              Explodir
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={explodeFactor}
              onChange={(e) => onExplodeFactorChange(Number(e.target.value))}
              className="bench-slider min-w-[70px] flex-1"
              aria-label="Explodir camadas"
            />
            <div className="flex shrink-0 items-center gap-1">
              {[
                { label: 'Montado', value: 0 },
                { label: 'Por dentro', value: 0.45 },
                { label: 'Explodido', value: 1 },
              ].map((preset) => {
                const isActive = Math.abs(explodeFactor - preset.value) < 0.04;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => onExplodePreset(preset.value)}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-all ${
                      isActive ? pillActive : pillIdle
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={`h-5 w-px ${
              isLight ? 'bg-slate-900/15' : 'bg-white/15'
            }`}
          />

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={openPartsPicker}
              className={`flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${
                partsOpen ? pillActive : pillIdle
              }`}
              title="Abrir lista rápida de peças"
            >
              <Layers className="h-4 w-4" />
              <span>Peças</span>
            </button>

            <button
              type="button"
              onClick={onToggleFanSpin}
              className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                fanSpinEnabled ? 'bg-cyan-500/20 text-cyan-500' : pillIdle
              }`}
              title={fanSpinEnabled ? 'Pausar ventoinhas' : 'Girar ventoinhas'}
              aria-label={
                fanSpinEnabled ? 'Pausar ventoinhas' : 'Girar ventoinhas'
              }
            >
              <Fan
                className={`h-4 w-4 ${fanSpinEnabled ? 'animate-spin' : ''}`}
                style={{ animationDuration: '3s' }}
              />
            </button>

            <button
              type="button"
              onClick={onToggleXray}
              className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                isXray ? 'bg-cyan-500/20 text-cyan-500' : pillIdle
              }`}
              title="Alternar Raio-X"
              aria-label="Alternar Raio-X"
            >
              <ScanEye className="h-4 w-4" />
            </button>

            {removedCount > 0 && (
              <button
                type="button"
                onClick={onRestoreAllComponents}
                className="flex h-9 items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 text-xs font-bold text-emerald-500 transition-colors hover:bg-emerald-500/30"
                title="Restaurar todas as peças removidas"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {removedCount}
              </button>
            )}

            <button
              type="button"
              onClick={onResetCamera}
              className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${pillIdle}`}
              title="Resetar câmera"
              aria-label="Resetar câmera"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
