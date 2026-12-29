'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import type {
  ChecklistProgressMap,
  DisassemblyStep,
} from '@/types/notebook';

interface DisassemblyChecklistPanelProps {
  notebookName: string;
  steps: DisassemblyStep[];
  progress: ChecklistProgressMap;
  onToggleStep: (stepNumber: number) => void;
  onReset: () => void;
}

export function DisassemblyChecklistPanel({
  notebookName,
  steps,
  progress,
  onToggleStep,
  onReset,
}: DisassemblyChecklistPanelProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const completedCount = steps.filter((s) => Boolean(progress[String(s.step)])).length;
  const totalCount = steps.length;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const criticalPending = steps.filter(
    (s) => s.critical && !progress[String(s.step)]
  ).length;

  return (
    <div className="flex h-full flex-col">
      {/* Progress Header */}
      <div className="shrink-0 border-b border-slate-800/80 p-3">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold text-slate-100">
              Desmontagem Segura
            </h3>
            <p className="text-[11px] text-slate-400">
              {completedCount} de {totalCount} etapas concluídas
            </p>
          </div>
          <span className="font-mono text-sm font-bold text-cyan-400">
            {percent}%
          </span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              percent === 100 ? 'bg-emerald-500' : 'bg-cyan-500'
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>

        {criticalPending > 0 && (
          <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-[11px] text-rose-200">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-rose-400" />
            <span>
              <strong>{criticalPending}</strong>{' '}
              {criticalPending === 1 ? 'alerta crítico pendente' : 'alertas críticos pendentes'}
            </span>
          </div>
        )}
      </div>

      {/* Checklist Items */}
      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {steps.map((item) => {
          const isChecked = Boolean(progress[String(item.step)]);
          return (
            <button
              key={item.step}
              type="button"
              onClick={() => onToggleStep(item.step)}
              className={`group flex w-full items-start gap-2.5 rounded-lg border p-2.5 text-left transition-all ${
                isChecked
                  ? 'border-emerald-500/30 bg-emerald-500/5 opacity-80'
                  : item.critical
                  ? 'border-rose-500/50 bg-rose-950/35 hover:border-rose-400/70'
                  : 'border-slate-800 bg-slate-900/70 hover:border-slate-700 hover:bg-slate-900'
              }`}
            >
              <span
                className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors ${
                  isChecked
                    ? 'border-emerald-500 bg-emerald-500 text-slate-950'
                    : item.critical
                    ? 'border-rose-400 bg-rose-500/10'
                    : 'border-slate-600 bg-slate-950 group-hover:border-cyan-400'
                }`}
              >
                {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
              </span>

              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-1.5">
                  <span className="font-mono text-[10px] font-bold text-slate-400">
                    ETAPA {item.step}
                  </span>
                  {item.critical && (
                    <span className="inline-flex items-center gap-1 rounded bg-rose-500/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-rose-300">
                      <AlertTriangle className="h-2.5 w-2.5" />
                      Crítico
                    </span>
                  )}
                </div>
                <p
                  className={`text-xs leading-relaxed ${
                    isChecked
                      ? 'text-slate-400 line-through decoration-slate-600'
                      : item.critical
                      ? 'font-medium text-rose-100'
                      : 'text-slate-200'
                  }`}
                >
                  {item.text}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Footer / Reset */}
      <div className="shrink-0 border-t border-slate-800/80 bg-slate-950/60 p-3">
        {!confirmReset ? (
          <button
            type="button"
            disabled={completedCount === 0}
            onClick={() => setConfirmReset(true)}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-rose-500/50 hover:text-rose-200 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reiniciar checklist ({notebookName})
          </button>
        ) : (
          <div className="space-y-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-2.5">
            <p className="text-center text-[11px] font-medium text-rose-200">
              Limpar progresso salvo desta máquina?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-300 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onReset();
                  setConfirmReset(false);
                }}
                className="flex-1 rounded-md bg-rose-600 px-2 py-1 text-xs font-semibold text-white hover:bg-rose-500"
              >
                Confirmar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
