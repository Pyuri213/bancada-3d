'use client';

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
  onClearSelection,
  onSwitchToTechnicalWithComponent,
}: GuidedOverlayProps) {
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
  const subtleBorder = isLight ? 'border-slate-900/10' : 'border-white/10';
  const pillIdle = isLight
    ? 'text-slate-600 hover:bg-slate-900/5 hover:text-slate-900'
    : 'text-slate-300 hover:bg-white/10 hover:text-white';
  const pillActive = isLight
    ? 'bg-slate-900 text-white shadow-sm'
    : 'bg-white text-slate-950 shadow-sm';

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between">
      {/* Floating Top Bar */}
      <div className="pt-safe flex flex-wrap items-center justify-between gap-2 px-3 pt-3 sm:px-5 sm:pt-4">
        {/* Brand */}
        <div
          className={`pointer-events-auto flex items-center gap-2 rounded-full px-3 py-1.5 ${glass}`}
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-400">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <span className={`text-xs font-bold tracking-tight ${textPrimary}`}>
            Bancada <span className="text-cyan-500">3D</span>
          </span>
        </div>

        {/* Notebook Pill Switcher */}
        <nav
          aria-label="Selecionar notebook"
          className={`no-scrollbar pointer-events-auto order-3 flex w-full items-center gap-1 overflow-x-auto rounded-full p-1 sm:order-2 sm:w-auto ${glass}`}
        >
          {notebooks.map((nb) => {
            const active = nb.id === activeNotebook.id;
            const shortName = SHORT_NAMES[nb.id] ?? nb.name;
            return (
              <button
                key={nb.id}
                type="button"
                onClick={() => onSelectNotebook(nb.id)}
                className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                  active ? pillActive : pillIdle
                }`}
              >
                {shortName}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Mode Switch + Theme Toggle */}
        <div className="pointer-events-auto order-2 flex items-center gap-1.5 sm:order-3">
          <div
            className={`flex items-center rounded-full p-0.5 ${glass}`}
            role="group"
            aria-label="Modo de experiência"
          >
            <button
              type="button"
              onClick={() => onExperienceModeChange('guided')}
              className={`min-h-[32px] rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
                experienceMode === 'guided' ? pillActive : pillIdle
              }`}
            >
              Guiado
            </button>
            <button
              type="button"
              onClick={() => onExperienceModeChange('technical')}
              className={`min-h-[32px] rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
                experienceMode === 'technical' ? pillActive : pillIdle
              }`}
            >
              Técnico
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-all ${glass} ${pillIdle}`}
            title={isLight ? 'Mudar para tema escuro' : 'Mudar para tema claro'}
            aria-label={
              isLight ? 'Mudar para tema escuro' : 'Mudar para tema claro'
            }
          >
            {isLight ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4 text-amber-300" />
            )}
          </button>
        </div>
      </div>

      {/* Friendly Component Card (when a part is selected) */}
      {selectedComponent && friendly && (
        <aside
          aria-label="Guia da peça selecionada"
          className={`animate-slide-up lg:animate-slide-in-right pointer-events-auto fixed inset-x-3 bottom-36 z-30 max-h-[50dvh] overflow-y-auto rounded-2xl p-4 sm:inset-x-auto sm:right-5 sm:top-20 sm:bottom-auto sm:w-[340px] sm:max-h-[calc(100dvh-13rem)] ${glass}`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                {selectedComponent.upgradeable ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-500">
                    <CheckCircle2 className="h-3 w-3" />
                    Pode trocar / melhorar
                  </span>
                ) : (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                      isLight
                        ? 'border-slate-900/15 bg-slate-900/5 text-slate-600'
                        : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                    }`}
                  >
                    <Lock className="h-3 w-3" />
                    Peça fixa na placa
                  </span>
                )}
                {isSelectedRemoved && (
                  <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-500">
                    Removida
                  </span>
                )}
              </div>
              <h2
                className={`text-sm font-bold leading-snug ${textPrimary}`}
              >
                {selectedComponent.name}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClearSelection}
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${subtleBorder} ${pillIdle}`}
              aria-label="Fechar cartão"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 space-y-2.5 text-xs">
            <div className={`border-t pt-2.5 ${subtleBorder}`}>
              <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-500">
                Para que serve
              </p>
              <p className={`mt-1 leading-relaxed ${textPrimary}`}>
                {friendly.whatItDoes}
              </p>
            </div>

            <div className={`border-t pt-2.5 ${subtleBorder}`}>
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-500">
                Posso trocar ou melhorar?
              </p>
              <p className={`mt-1 leading-relaxed ${textPrimary}`}>
                {friendly.upgradeText}
              </p>
            </div>

            <div className={`border-t pt-2.5 ${subtleBorder}`}>
              <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-500">
                <ShieldAlert className="h-3 w-3" />
                Cuidado ao mexer
              </p>
              <p className={`mt-1 leading-relaxed ${textSecondary}`}>
                {friendly.careTip}
              </p>
            </div>
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onToggleRemoveComponent(selectedComponent.id)}
              className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition-all ${
                isSelectedRemoved
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500/25'
                  : 'border-rose-500/40 bg-rose-500/15 text-rose-500 hover:bg-rose-500/25'
              }`}
            >
              {isSelectedRemoved ? (
                <>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reinstalar peça
                </>
              ) : (
                <>
                  <PackageMinus className="h-3.5 w-3.5" />
                  Remover peça
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                onSwitchToTechnicalWithComponent(selectedComponent.id)
              }
              className={`flex min-h-[38px] items-center justify-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition-all ${
                isLight
                  ? 'border-slate-900/15 bg-slate-900/5 text-slate-800 hover:bg-slate-900 hover:text-white'
                  : 'border-white/15 bg-white/10 text-white hover:bg-white hover:text-slate-950'
              }`}
            >
              <Wrench className="h-3.5 w-3.5" />
              <span>Técnico</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </aside>
      )}

      {/* Bottom Dock Area */}
      <div className="pb-safe flex flex-col items-center gap-2 px-3 pb-3 sm:px-5 sm:pb-4">
        {/* Subtle floating hint when nothing is selected */}
        {!selectedComponent && (
          <p
            className={`pointer-events-none hidden rounded-full px-3.5 py-1 text-[11px] font-medium sm:block ${glass} ${textSecondary}`}
          >
            Clique em qualquer peça para saber para que serve
          </p>
        )}

        {/* Main Floating Glass Dock */}
        <div
          className={`pointer-events-auto flex w-full max-w-4xl flex-col gap-2 rounded-2xl px-3 py-2.5 md:flex-row md:items-center md:gap-4 md:rounded-full md:px-4 md:py-2 ${glass}`}
        >
          {/* Lid Angle Slider */}
          <div className="flex flex-1 items-center gap-2">
            <span
              className={`shrink-0 text-[10px] font-semibold uppercase tracking-wider ${textSecondary}`}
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
              className={`w-10 shrink-0 text-right font-mono text-[11px] font-bold ${textPrimary}`}
            >
              {Math.round(lidAngleDeg)}°
            </span>
            {isTabletMode && (
              <span className="shrink-0 rounded-full bg-cyan-500/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-cyan-400">
                Modo Tablet
              </span>
            )}
          </div>

          <div
            className={`hidden h-5 w-px md:block ${
              isLight ? 'bg-slate-900/15' : 'bg-white/15'
            }`}
          />

          {/* Explode Slider + Quick Chips */}
          <div className="flex flex-1 flex-wrap items-center gap-2 sm:flex-nowrap">
            <span
              className={`shrink-0 text-[10px] font-semibold uppercase tracking-wider ${textSecondary}`}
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
                    className={`rounded-full px-2 py-1 text-[10px] font-semibold transition-all ${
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
            className={`hidden h-5 w-px md:block ${
              isLight ? 'bg-slate-900/15' : 'bg-white/15'
            }`}
          />

          {/* Quick Action Icon Buttons */}
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={onToggleFanSpin}
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                fanSpinEnabled
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : pillIdle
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
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                isXray ? 'bg-cyan-500/20 text-cyan-400' : pillIdle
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
                className="flex h-8 items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 text-[10px] font-bold text-emerald-400 transition-colors hover:bg-emerald-500/30"
                title="Restaurar todas as peças removidas"
              >
                <RotateCcw className="h-3 w-3" />
                {removedCount}
              </button>
            )}

            <button
              type="button"
              onClick={onResetCamera}
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${pillIdle}`}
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
