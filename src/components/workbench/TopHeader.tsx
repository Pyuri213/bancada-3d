'use client';

import { useState } from 'react';
import {
  Cpu,
  HardDrive,
  Info,
  MemoryStick,
  Monitor,
  Wrench,
  Zap,
  AlertTriangle,
  CheckCircle2,
  X,
  SlidersHorizontal,
  MoreHorizontal,
} from 'lucide-react';
import type { AppExperienceMode, NotebookModel } from '@/types/notebook';

interface TopHeaderProps {
  notebooks: NotebookModel[];
  activeNotebook: NotebookModel;
  onSelectNotebook: (id: string) => void;
  onOpenBenchTools: () => void;
  calibrationOpen: boolean;
  onToggleCalibration: () => void;
  calibrationCount: number;
  experienceMode: AppExperienceMode;
  onExperienceModeChange: (mode: AppExperienceMode) => void;
}

export function TopHeader({
  notebooks,
  activeNotebook,
  onSelectNotebook,
  onOpenBenchTools,
  calibrationOpen,
  onToggleCalibration,
  calibrationCount,
  experienceMode,
  onExperienceModeChange,
}: TopHeaderProps) {
  const [showHistoryPopover, setShowHistoryPopover] = useState(false);
  const [showMobileSpecs, setShowMobileSpecs] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const criticalCount = activeNotebook.components.filter(
    (c) => c.riskLevel === 'critical'
  ).length;

  return (
    <header className="pt-safe relative z-30 shrink-0 border-b border-slate-800 bg-slate-950/95 backdrop-blur-md">
      {/* Main row */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 lg:flex-nowrap lg:px-4">
        {/* Brand */}
        <div className="flex shrink-0 items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-400 shadow-[0_0_16px_-4px_rgba(6,182,212,0.45)]">
            <svg
              viewBox="0 0 24 24"
              className="h-4.5 w-4.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 2L3 7l9 5 9-5-9-5z" />
              <path d="M3 12l9 5 9-5" />
              <path d="M3 17l9 5 9-5" />
            </svg>
          </div>
          <div className="leading-tight">
            <h1 className="text-sm font-bold tracking-tight text-slate-100">
              Bancada <span className="text-cyan-400">3D</span>
            </h1>
            <p className="hidden text-xs font-medium text-slate-500 sm:block">
              Modo Técnico
            </p>
          </div>
        </div>

        {/* Fast Switcher Pills */}
        <nav
          aria-label="Selecionar notebook"
          className="no-scrollbar order-3 flex w-full items-center gap-1.5 overflow-x-auto pb-0.5 lg:order-2 lg:w-auto lg:justify-center lg:pb-0"
        >
          {notebooks.map((nb) => {
            const isActive = nb.id === activeNotebook.id;
            const isUsbC = nb.specs.powerInput.toLowerCase().includes('usb-c');
            return (
              <button
                key={nb.id}
                type="button"
                onClick={() => onSelectNotebook(nb.id)}
                className={`group flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[13px] font-medium transition-all lg:min-h-0 lg:px-2.5 lg:text-xs ${
                  isActive
                    ? 'border-cyan-500/70 bg-cyan-500/15 text-cyan-100 shadow-[0_0_12px_-3px_rgba(6,182,212,0.4)]'
                    : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full transition-colors ${
                    isActive
                      ? 'bg-cyan-400'
                      : 'bg-slate-600 group-hover:bg-slate-400'
                  }`}
                />
                <span className="whitespace-nowrap">{nb.name}</span>
                {isUsbC && (
                  <span
                    className={`rounded px-1.5 py-px text-xs font-semibold uppercase ${
                      isActive
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    PD
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="order-2 flex shrink-0 items-center gap-1.5 lg:order-3 lg:gap-2">
          {/* Guided / Technical Switch (visible on all sizes!) */}
          <div
            className="flex min-h-[40px] items-center rounded-lg border border-slate-800 bg-slate-900/80 p-0.5 lg:min-h-0"
            role="group"
            aria-label="Modo de experiência"
          >
            <button
              type="button"
              onClick={() => onExperienceModeChange('guided')}
              className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-semibold transition-colors lg:min-h-0 ${
                experienceMode === 'guided'
                  ? 'bg-slate-100 text-slate-950'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Guiado
            </button>
            <button
              type="button"
              onClick={() => onExperienceModeChange('technical')}
              className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-semibold transition-colors lg:min-h-0 ${
                experienceMode === 'technical'
                  ? 'bg-cyan-500/20 text-cyan-200'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Técnico
            </button>
          </div>

          {/* Desktop inline buttons (lg+) */}
          <button
            type="button"
            onClick={() => setShowHistoryPopover((prev) => !prev)}
            className={`hidden items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors lg:flex ${
              showHistoryPopover
                ? 'border-amber-500/50 bg-amber-500/15 text-amber-200'
                : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-700 hover:text-slate-100'
            }`}
            title="Histórico conhecido, prós e pontos de atenção"
          >
            <Info className="h-3.5 w-3.5" />
            <span>Histórico</span>
            {criticalCount > 0 && (
              <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-xs font-semibold text-rose-300">
                {criticalCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleCalibration}
            className={`relative hidden items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors lg:flex ${
              calibrationOpen
                ? 'border-amber-500/70 bg-amber-500/20 text-amber-100'
                : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-amber-500/40 hover:text-amber-200'
            }`}
            title="Modo Calibração 3D (ajuste de posição e tamanho em cm)"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Calibrar</span>
            {calibrationCount > 0 && (
              <span className="rounded bg-amber-500 px-1.5 py-px font-mono text-xs font-bold text-slate-950">
                {calibrationCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenBenchTools}
            className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-cyan-500/50 bg-cyan-500/15 px-2.5 py-1.5 text-xs font-semibold text-cyan-200 transition-all hover:border-cyan-400 hover:bg-cyan-500/25 hover:text-white lg:min-h-0 lg:px-3"
          >
            <Wrench className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Bancada &amp; Ferramentas</span>
            <span className="lg:hidden">Ferram.</span>
          </button>

          {/* Mobile / Tablet "Mais" dropdown holding Specs, Histórico, Calibrar */}
          <div className="relative lg:hidden">
            <button
              type="button"
              onClick={() => setShowMoreMenu((prev) => !prev)}
              className={`relative flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
                showMoreMenu || showMobileSpecs || calibrationOpen
                  ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                  : 'border-slate-800 bg-slate-900/80 text-slate-300'
              }`}
              aria-label="Mais opções"
            >
              <MoreHorizontal className="h-4.5 w-4.5" />
              {calibrationCount > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-400" />
              )}
            </button>

            {showMoreMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowMoreMenu(false)}
                />
                <div className="absolute right-0 top-12 z-50 w-52 overflow-hidden rounded-xl border border-slate-700 bg-slate-950 p-1.5 shadow-2xl shadow-black/80">
                  <button
                    type="button"
                    onClick={() => {
                      setShowMobileSpecs((s) => !s);
                      setShowMoreMenu(false);
                    }}
                    className="flex min-h-[42px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-slate-200 hover:bg-slate-800"
                  >
                    <Cpu className="h-4 w-4 text-emerald-400" />
                    <span>Ficha Técnica</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowHistoryPopover(true);
                      setShowMoreMenu(false);
                    }}
                    className="flex min-h-[42px] w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-slate-200 hover:bg-slate-800"
                  >
                    <span className="flex items-center gap-2.5">
                      <Info className="h-4 w-4 text-amber-400" />
                      Histórico &amp; Riscos
                    </span>
                    {criticalCount > 0 && (
                      <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-xs font-bold text-rose-300">
                        {criticalCount}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onToggleCalibration();
                      setShowMoreMenu(false);
                    }}
                    className="flex min-h-[42px] w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-slate-200 hover:bg-slate-800"
                  >
                    <span className="flex items-center gap-2.5">
                      <SlidersHorizontal className="h-4 w-4 text-cyan-400" />
                      Calibrar 3D
                    </span>
                    {calibrationCount > 0 && (
                      <span className="rounded bg-amber-500 px-1.5 py-0.5 font-mono text-xs font-bold text-slate-950">
                        {calibrationCount}
                      </span>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Compact Spec Strip (always visible on lg+) */}
      <div className="hidden flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-800/80 bg-slate-900/50 px-4 py-1.5 text-xs text-slate-400 lg:flex">
        <span
          className="inline-flex items-center gap-1.5 truncate"
          title={activeNotebook.specs.cpu}
        >
          <Cpu className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <span className="max-w-[230px] truncate text-slate-200">
            {activeNotebook.specs.cpu}
          </span>
        </span>
        <span
          className="inline-flex items-center gap-1.5 truncate"
          title={activeNotebook.specs.ram}
        >
          <MemoryStick className="h-3.5 w-3.5 shrink-0 text-blue-400" />
          <span className="max-w-[240px] truncate text-slate-200">
            {activeNotebook.specs.ram}
          </span>
        </span>
        <span
          className="inline-flex items-center gap-1.5 truncate"
          title={activeNotebook.specs.storage}
        >
          <HardDrive className="h-3.5 w-3.5 shrink-0 text-violet-400" />
          <span className="max-w-[240px] truncate text-slate-200">
            {activeNotebook.specs.storage}
          </span>
        </span>
        <span
          className="inline-flex items-center gap-1.5 truncate"
          title={activeNotebook.specs.powerInput}
        >
          <Zap className="h-3.5 w-3.5 shrink-0 text-amber-400" />
          <span className="max-w-[250px] truncate text-amber-200">
            {activeNotebook.specs.powerInput}
          </span>
        </span>
        <span
          className="hidden items-center gap-1.5 truncate xl:inline-flex"
          title={activeNotebook.specs.display}
        >
          <Monitor className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
          <span className="max-w-[220px] truncate text-slate-300">
            {activeNotebook.specs.display}
          </span>
        </span>
        <span className="ml-auto font-mono text-xs text-slate-500">
          {activeNotebook.dimensionsCm.width} ×{' '}
          {activeNotebook.dimensionsCm.depth} ×{' '}
          {activeNotebook.dimensionsCm.height} cm
        </span>
      </div>

      {/* Collapsible Mobile/Tablet Spec Strip */}
      {showMobileSpecs && (
        <div className="grid grid-cols-1 gap-2 border-t border-slate-800/80 bg-slate-900/85 px-3 py-2.5 text-xs text-slate-300 sm:grid-cols-2 lg:hidden">
          <div className="flex items-start gap-2">
            <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>{activeNotebook.specs.cpu}</span>
          </div>
          <div className="flex items-start gap-2">
            <MemoryStick className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
            <span>{activeNotebook.specs.ram}</span>
          </div>
          <div className="flex items-start gap-2">
            <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
            <span>{activeNotebook.specs.storage}</span>
          </div>
          <div className="flex items-start gap-2">
            <Zap className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span className="text-amber-200">{activeNotebook.specs.powerInput}</span>
          </div>
          <div className="flex items-start gap-2 sm:col-span-2">
            <Monitor className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
            <span>
              {activeNotebook.specs.display} •{' '}
              <span className="font-mono text-slate-400">
                {activeNotebook.dimensionsCm.width} ×{' '}
                {activeNotebook.dimensionsCm.depth} ×{' '}
                {activeNotebook.dimensionsCm.height} cm
              </span>
            </span>
          </div>
        </div>
      )}

      {/* History / Pros & Cons Popover */}
      {showHistoryPopover && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            onClick={() => setShowHistoryPopover(false)}
          />
          <div className="absolute right-3 top-14 z-50 w-[min(420px,calc(100vw-1.5rem))] rounded-xl border border-slate-700 bg-slate-950/98 p-4 shadow-2xl shadow-black/70">
            <div className="mb-3 flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-slate-100">
                  {activeNotebook.name}
                </h2>
                <p className="text-xs text-slate-400">
                  {activeNotebook.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowHistoryPopover(false)}
                className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                aria-label="Fechar resumo"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[65vh] space-y-3 overflow-y-auto text-[13px]">
              <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/5 p-3">
                <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  Pontos Positivos
                </div>
                <ul className="space-y-1 text-slate-300">
                  {activeNotebook.pros.map((pro, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                      <span>{pro}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-amber-500/25 bg-amber-500/5 p-3">
                <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-amber-300">
                  <AlertTriangle className="h-4 w-4" />
                  Pontos de Atenção &amp; Histórico
                </div>
                <ul className="space-y-1 text-slate-300">
                  {activeNotebook.cons.map((con, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                      <span>{con}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Ferramentas Necessárias
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeNotebook.specs.toolsRequired.map((tool) => (
                    <span
                      key={tool}
                      className="rounded border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-xs text-slate-200"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
