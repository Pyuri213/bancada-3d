'use client';

import { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Crosshair,
  Stethoscope,
  CheckCircle2,
  Circle,
} from 'lucide-react';
import type { DiagnosticTree, TestPoint } from '@/types/notebook';

interface DiagnosticTreePanelProps {
  trees: DiagnosticTree[];
  testPoints: TestPoint[];
  onFocusTestPoint: (testPointId: string) => void;
}

function extractTestPointIds(text: string, available: Set<string>): string[] {
  const matches = text.match(/\bTP\d+\b/g);
  if (!matches) return [];
  const unique = new Set<string>();
  for (const m of matches) {
    if (available.has(m)) unique.add(m);
  }
  return Array.from(unique);
}

export function DiagnosticTreePanel({
  trees,
  testPoints,
  onFocusTestPoint,
}: DiagnosticTreePanelProps) {
  const [expandedIndex, setExpandedIndex] = useState<number>(0);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  const tpMap = new Map(testPoints.map((tp) => [tp.id, tp]));
  const tpIds = new Set(testPoints.map((tp) => tp.id));

  const toggleStep = (key: string) => {
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 border-b border-slate-800/80 p-3">
        <div className="flex items-center gap-2">
          <Stethoscope className="h-4 w-4 text-cyan-400" />
          <h3 className="text-xs font-semibold text-slate-100">
            Diagnóstico Guiado
          </h3>
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
          Do teste menos invasivo ao mais invasivo. Clique nos pins{' '}
          <span className="font-mono text-amber-300">TP</span> para focar no 3D.
        </p>
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
        {trees.map((tree, tIdx) => {
          const isOpen = expandedIndex === tIdx;
          const completedInTree = tree.steps.filter(
            (_, sIdx) => checkedSteps[`${tIdx}-${sIdx}`]
          ).length;

          return (
            <div
              key={tree.symptom}
              className={`overflow-hidden rounded-xl border transition-colors ${
                isOpen
                  ? 'border-cyan-500/40 bg-slate-900/90'
                  : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'
              }`}
            >
              <button
                type="button"
                onClick={() => setExpandedIndex(isOpen ? -1 : tIdx)}
                className="flex w-full items-start justify-between gap-2 p-3 text-left"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-400">
                    <span>Sintoma {tIdx + 1}</span>
                    {completedInTree > 0 && (
                      <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-emerald-300">
                        {completedInTree}/{tree.steps.length}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-100">
                    {tree.symptom}
                  </p>
                </div>
                {isOpen ? (
                  <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                ) : (
                  <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                )}
              </button>

              {isOpen && (
                <div className="space-y-2 border-t border-slate-800/80 p-2.5">
                  {tree.steps.map((stepText, sIdx) => {
                    const stepKey = `${tIdx}-${sIdx}`;
                    const done = Boolean(checkedSteps[stepKey]);
                    const referencedTPs = extractTestPointIds(stepText, tpIds);

                    return (
                      <div
                        key={stepKey}
                        className={`rounded-lg border p-2.5 transition-colors ${
                          done
                            ? 'border-emerald-500/25 bg-emerald-500/5'
                            : 'border-slate-800 bg-slate-950/70'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <button
                            type="button"
                            onClick={() => toggleStep(stepKey)}
                            className="mt-0.5 shrink-0 text-slate-400 transition-colors hover:text-cyan-400"
                            aria-label={`Marcar etapa ${sIdx + 1}`}
                          >
                            {done ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                            ) : (
                              <Circle className="h-4 w-4" />
                            )}
                          </button>

                          <div className="min-w-0 flex-1">
                            <p className="font-mono text-[10px] font-semibold text-slate-500">
                              PASSO {sIdx + 1}
                            </p>
                            <p
                              className={`mt-0.5 text-xs leading-relaxed ${
                                done
                                  ? 'text-slate-400 line-through decoration-slate-600'
                                  : 'text-slate-200'
                              }`}
                            >
                              {stepText}
                            </p>

                            {referencedTPs.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {referencedTPs.map((tpId) => {
                                  const tp = tpMap.get(tpId);
                                  return (
                                    <button
                                      key={tpId}
                                      type="button"
                                      onClick={() => onFocusTestPoint(tpId)}
                                      className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/15 px-2 py-1 text-[10px] font-semibold text-amber-200 transition-colors hover:border-amber-400 hover:bg-amber-500/25 hover:text-white"
                                      title={tp?.name}
                                    >
                                      <Crosshair className="h-3 w-3 text-amber-400" />
                                      <span>Focar {tpId}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
