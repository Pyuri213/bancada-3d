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
}: ViewerToolbarProps) {
  const percent = Math.round(explodeFactor * 100);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-800 bg-slate-950/95 px-3 py-2 backdrop-blur-md">
      {/* Exploded View Slider & Presets */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-2">
          <Layers className="h-3.5 w-3.5 text-cyan-400" />
          <span className="hidden text-[11px] font-medium text-slate-300 sm:inline">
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
            className="bench-slider w-28 sm:w-36"
          />
          <span className="w-9 text-right font-mono text-[11px] font-semibold text-cyan-300">
            {percent}%
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 p-0.5">
          {PRESETS.map((preset) => {
            const active = Math.abs(explodeFactor - preset.value) < 0.02;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onExplodeFactorChange(preset.value)}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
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

      {/* View Modes & Camera Reset */}
      <div className="flex flex-wrap items-center gap-1.5">
        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 p-0.5">
          <button
            type="button"
            onClick={() => onViewModeChange('normal')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
              viewMode === 'normal'
                ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Normal</span>
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange('xray')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
              viewMode === 'xray'
                ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-500/40'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <ScanEye className="h-3.5 w-3.5" />
            <span>Raio-X</span>
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange('risk')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
              viewMode === 'risk'
                ? 'bg-rose-500/20 text-rose-200 ring-1 ring-rose-500/40'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Mapa de Risco</span>
            <span className="sm:hidden">Risco</span>
            {criticalComponentCount > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] font-bold ${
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
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
              viewMode === 'testpoints'
                ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-500/40'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Pontos de Teste</span>
            <span className="sm:hidden">TPs</span>
            <span
              className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] font-bold ${
                viewMode === 'testpoints'
                  ? 'bg-emerald-400 text-slate-950'
                  : 'bg-cyan-500/20 text-cyan-300'
              }`}
            >
              {testPointCount}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={onResetCamera}
          title="Resetar câmera para vista isométrica"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition-colors hover:border-cyan-500/50 hover:text-cyan-200 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Resetar Câmera</span>
        </button>
      </div>
    </div>
  );
}
