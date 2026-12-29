'use client';

import React from 'react';
import {
  AlertTriangle,
  Crosshair,
  Eye,
  Layers,
  RotateCcw,
  ScanEye,
} from 'lucide-react';
import type { ViewMode } from '@/types/notebook';
import { EXPLODE_PRESET_VALUES } from '@/lib/data';

export interface ViewerToolbarProps {
  explodeFactor: number;
  onExplodeFactorChange: (value: number) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onResetCamera: () => void;
  testPointCount: number;
  criticalComponentCount: number;
  removedCount?: number;
  onRestoreAllComponents?: () => void;
}

const PRESETS: Array<{ label: string; value: number }> = [
  { label: 'Montado', value: EXPLODE_PRESET_VALUES.assembled },
  { label: 'Manutenção', value: EXPLODE_PRESET_VALUES.maintenance },
  { label: 'Explodido', value: EXPLODE_PRESET_VALUES.exploded },
];

export function ViewerToolbar({
  explodeFactor,
  onExplodeFactorChange,
  viewMode,
  onViewModeChange,
  onResetCamera,
  testPointCount,
  criticalComponentCount,
  removedCount = 0,
  onRestoreAllComponents,
}: ViewerToolbarProps) {
  const percent = Math.round(explodeFactor * 100);

  return (
    <div className="flex flex-col gap-2 border-t border-slate-800 bg-slate-950/95 px-2.5 py-2 backdrop-blur-md lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:px-3">
      {/* Exploded View Slider & Presets */}
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-2.5">
        <div className="flex items-center gap-2.5">
          <Layers className="h-4 w-4 shrink-0 text-cyan-400" />
          <span className="hidden text-xs font-medium text-slate-300 md:inline">
            Vista Explodida
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={percent}
            onChange={(e) => onExplodeFactorChange(Number(e.target.value) / 100)}
            aria-label="Controle de vista explodida"
            className="bench-slider min-w-[110px] flex-1 sm:w-36"
          />
          <span className="w-11 shrink-0 text-right font-mono text-[13px] font-semibold text-cyan-300">
            {percent}%
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1 rounded-lg border border-slate-800 bg-slate-900/70 p-0.5 sm:flex sm:items-center">
          {PRESETS.map((preset) => {
            const active = Math.abs(explodeFactor - preset.value) < 0.02;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onExplodeFactorChange(preset.value)}
                className={`min-h-[42px] rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer lg:min-h-[34px] lg:py-1 ${
                  active
                    ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* View Modes, Restore Removed & Camera Reset — 100% visible with zero horizontal scrolling */}
      <div className="flex flex-col gap-1.5 lg:flex-row lg:items-center">
        <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 p-1 sm:grid-cols-4 lg:flex lg:items-center lg:gap-1 lg:p-0.5">
          <button
            type="button"
            onClick={() => onViewModeChange('normal')}
            className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer lg:min-h-[34px] lg:py-1 ${
              viewMode === 'normal'
                ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <Eye className="h-3.5 w-3.5 shrink-0" />
            <span>Normal</span>
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange('xray')}
            className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer lg:min-h-[34px] lg:py-1 ${
              viewMode === 'xray'
                ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-500/40'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <ScanEye className="h-3.5 w-3.5 shrink-0" />
            <span>Raio-X</span>
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange('risk')}
            className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer lg:min-h-[34px] lg:py-1 ${
              viewMode === 'risk'
                ? 'bg-rose-500/20 text-rose-200 ring-1 ring-rose-500/40'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden xl:inline">Mapa de Risco</span>
            <span className="xl:hidden">Risco</span>
            {criticalComponentCount > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[11px] leading-none font-bold ${
                  viewMode === 'risk'
                    ? 'bg-rose-500 text-slate-950'
                    : 'bg-rose-500/25 text-rose-300'
                }`}
              >
                {criticalComponentCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange('testpoints')}
            className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer lg:min-h-[34px] lg:py-1 ${
              viewMode === 'testpoints'
                ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-500/40'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <Crosshair className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden xl:inline">Pontos de Teste</span>
            <span className="xl:hidden">TPs</span>
            <span
              className={`rounded-full px-1.5 py-0.5 font-mono text-[11px] leading-none font-bold ${
                viewMode === 'testpoints'
                  ? 'bg-emerald-400 text-slate-950'
                  : 'bg-cyan-500/20 text-cyan-300'
              }`}
            >
              {testPointCount}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {removedCount > 0 && onRestoreAllComponents && (
            <button
              type="button"
              onClick={onRestoreAllComponents}
              title="Restaurar todas as peças removidas"
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 whitespace-nowrap transition-colors hover:bg-emerald-500/25 cursor-pointer lg:min-h-[34px] lg:flex-initial lg:py-1"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              <span>Restaurar ({removedCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={onResetCamera}
            title="Resetar câmera para vista isométrica"
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 whitespace-nowrap transition-colors hover:border-cyan-500/50 hover:text-cyan-200 cursor-pointer lg:min-h-[34px] lg:flex-initial lg:py-1"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
            <span>Resetar Câmera</span>
          </button>
        </div>
      </div>
    </div>
  );
}
