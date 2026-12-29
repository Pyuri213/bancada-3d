'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Crosshair,
  Gauge,
  Layers,
  NotebookPen,
  Package,
  PackageMinus,
  RotateCcw,
  ShieldAlert,
  Wrench,
  X,
  Zap,
  ArrowUpRight,
  CircleCheck,
  CircleX,
  SlidersHorizontal,
  PlayCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type {
  DimensionSource,
  MeasurementNotesMap,
  NotebookComponent,
  NotebookModel,
  TestPoint,
} from '@/types/notebook';
import {
  getDimensionSourceLabel,
  getLayerName,
  getRiskColor,
  getRiskLabel,
  getShapeTypeLabel,
  getSubsystemColor,
  getSubsystemLabel,
  getTestPointsForComponent,
} from '@/lib/data';

interface ComponentInspectorPanelProps {
  notebook: NotebookModel;
  selectedComponent: NotebookComponent | null;
  selectedTestPoint: TestPoint | null;
  measurements: MeasurementNotesMap;
  onSaveMeasurement: (targetId: string, value: string, notes?: string) => void;
  onClearSelection: () => void;
  onFocusTestPoint: (testPointId: string) => void;
  onSelectComponent: (componentId: string) => void;
  onOpenBenchTools: (tab?: 'multimeter' | 'power-supply' | 'usbc-pd' | 'bios') => void;
  removedComponentIds: string[];
  onToggleRemoveComponent: (componentId: string) => void;
  onCalibrateComponent: (componentId: string) => void;
  onCloseMobile?: () => void;
}

function getDimensionSourceBadgeStyle(source?: DimensionSource): string {
  switch (source) {
    case 'verified_listing':
      return 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300';
    case 'standard':
      return 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300';
    case 'estimated_from_chassis':
    default:
      return 'border-amber-500/40 bg-amber-500/15 text-amber-300';
  }
}

function getRepairStatus(comp: NotebookComponent): {
  label: string;
  className: string;
} {
  const combined = `${comp.name} ${comp.notes} ${comp.partNumbers.join(' ')}`.toLowerCase();
  if (comp.upgradeable) {
    return {
      label: 'Modular / Substituível',
      className:
        'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    };
  }
  if (/rebitad/.test(combined)) {
    return {
      label: 'Rebitado / Integrado',
      className: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
    };
  }
  if (/soldad|bga|onboard/.test(combined)) {
    return {
      label: 'Soldado (BGA / Onboard)',
      className: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
    };
  }
  return {
    label: 'Fixo / Estrutural',
    className: 'border-slate-700 bg-slate-800/80 text-slate-300',
  };
}

export function ComponentInspectorPanel({
  notebook,
  selectedComponent,
  selectedTestPoint,
  measurements,
  onSaveMeasurement,
  onClearSelection,
  onFocusTestPoint,
  onSelectComponent,
  onOpenBenchTools,
  removedComponentIds,
  onToggleRemoveComponent,
  onCalibrateComponent,
  onCloseMobile,
}: ComponentInspectorPanelProps) {
  const [copiedPn, setCopiedPn] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState('');
  const [draftMeasuredValue, setDraftMeasuredValue] = useState('');
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [videosExpanded, setVideosExpanded] = useState(false);

  const activeTargetId = selectedTestPoint
    ? `tp:${selectedTestPoint.id}`
    : selectedComponent
    ? `comp:${selectedComponent.id}`
    : null;

  useEffect(() => {
    if (!activeTargetId) {
      setDraftNote('');
      setDraftMeasuredValue('');
      return;
    }
    const existing = measurements[activeTargetId];
    setDraftMeasuredValue(existing?.value ?? '');
    setDraftNote(existing?.notes ?? '');
    setSavedFeedback(false);
  }, [activeTargetId, notebook.id, measurements]);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPn(text);
      setTimeout(() => setCopiedPn(null), 1600);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handlePersistNote = (value: string, notes: string) => {
    if (!activeTargetId) return;
    onSaveMeasurement(activeTargetId, value, notes);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 1200);
  };

  const criticalCount = notebook.components.filter(
    (c) => c.riskLevel === 'critical'
  ).length;
  const highCount = notebook.components.filter(
    (c) => c.riskLevel === 'high'
  ).length;
  const isUsbC = notebook.specs.powerInput.toLowerCase().includes('usb-c');

  // ---------- TestPoint Inspection Mode ----------
  if (selectedTestPoint) {
    const parentComponent = notebook.components.find(
      (c) => c.id === selectedTestPoint.componentId
    );
    const existingEntry = measurements[`tp:${selectedTestPoint.id}`];

    return (
      <aside className="flex h-full w-full flex-col border-l border-slate-800 bg-slate-950/95">
        <div className="flex shrink-0 items-start justify-between gap-2 border-b border-amber-500/30 bg-amber-950/20 p-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="rounded bg-amber-500 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                {selectedTestPoint.id}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                Ponto de Teste
              </span>
            </div>
            <h2 className="mt-1 text-sm font-semibold leading-snug text-slate-100">
              {selectedTestPoint.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              onClearSelection();
              onCloseMobile?.();
            }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-700/80 bg-slate-900/60 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Fechar ponto de teste"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-3 text-xs">
          {/* Instrument & Scale */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500">
                Ferramenta
              </p>
              <p className="mt-0.5 font-semibold text-slate-100">
                {selectedTestPoint.tool}
              </p>
            </div>
            <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-2.5">
              <p className="text-[10px] uppercase tracking-wider text-cyan-400/80">
                Escala / Modo
              </p>
              <p className="mt-0.5 font-mono font-semibold text-cyan-200">
                {selectedTestPoint.scale}
              </p>
            </div>
          </div>

          {/* Probes */}
          <div className="space-y-2">
            <div className="rounded-lg border border-slate-700 bg-slate-900 p-2.5">
              <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full border border-slate-500 bg-slate-950" />
                Ponta Preta (COM / GND)
              </div>
              <p className="text-slate-200">{selectedTestPoint.blackProbe}</p>
            </div>

            <div className="rounded-lg border border-rose-500/35 bg-rose-950/25 p-2.5">
              <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-rose-300">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                Ponta Vermelha (Sinal / Positivo)
              </div>
              <p className="text-rose-100">{selectedTestPoint.redProbe}</p>
            </div>
          </div>

          {/* Expected vs Fault */}
          <div className="space-y-2">
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5">
              <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                <CircleCheck className="h-3.5 w-3.5" />
                Leitura Esperada (OK)
              </div>
              <p className="font-medium text-emerald-100">
                {selectedTestPoint.expectedOk}
              </p>
            </div>

            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5">
              <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                <CircleX className="h-3.5 w-3.5" />
                Indício de Defeito
              </div>
              <p className="text-amber-100">
                {selectedTestPoint.faultIndication}
              </p>
            </div>
          </div>

          {/* Parent component shortcut */}
          {parentComponent && (
            <button
              type="button"
              onClick={() => onSelectComponent(parentComponent.id)}
              className="flex min-h-[42px] w-full items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-left transition-colors hover:border-cyan-500/40 hover:bg-slate-900"
            >
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-slate-500">
                  Peça vinculada
                </p>
                <p className="truncate font-medium text-slate-200">
                  {parentComponent.name}
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-cyan-400" />
            </button>
          )}

          {/* Measurement Recording */}
          <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="tp-measured-value"
                className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400"
              >
                <Gauge className="h-3.5 w-3.5 text-cyan-400" />
                Registro de Medição
              </label>
              {savedFeedback && (
                <span className="text-[10px] font-medium text-emerald-400">
                  Salvo
                </span>
              )}
            </div>
            <input
              id="tp-measured-value"
              type="text"
              value={draftMeasuredValue}
              onChange={(e) => {
                setDraftMeasuredValue(e.target.value);
                handlePersistNote(e.target.value, draftNote);
              }}
              placeholder="Ex.: 19.2V estável, OL, 0.45Ω..."
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-2.5 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none lg:py-1.5"
            />
            <textarea
              rows={3}
              value={draftNote}
              onChange={(e) => {
                setDraftNote(e.target.value);
                handlePersistNote(draftMeasuredValue, e.target.value);
              }}
              placeholder="Observações de bancada para este ponto de teste..."
              className="w-full resize-none rounded-md border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none lg:py-1.5"
            />
            {existingEntry?.updatedAt && (
              <p className="text-[10px] text-slate-500">
                Atualizado:{' '}
                {new Date(existingEntry.updatedAt).toLocaleString('pt-BR')}
              </p>
            )}
          </div>

          {/* Safety Disclaimer */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-2.5 text-[10px] leading-relaxed text-slate-400">
            <ShieldAlert className="mr-1 inline h-3 w-3 text-amber-400" />
            Testes universais e seguros de bancada. Para reparo SMD específico
            (CI PWM, MOSFETs, Super I/O), consulte o esquema elétrico e
            boardview exatos da revisão da placa.
          </div>
        </div>
      </aside>
    );
  }

  // ---------- Component Inspection Mode ----------
  if (selectedComponent) {
    const subColor = getSubsystemColor(selectedComponent.subsystem);
    const riskColor = getRiskColor(selectedComponent.riskLevel);
    const repairStatus = getRepairStatus(selectedComponent);
    const isRemoved = removedComponentIds.includes(selectedComponent.id);
    const linkedTestPoints = getTestPointsForComponent(
      notebook,
      selectedComponent.id
    );
    const isWarningNote =
      selectedComponent.riskLevel === 'critical' ||
      selectedComponent.riskLevel === 'high' ||
      /crítico|obrigatório|atenção|não/i.test(selectedComponent.notes);

    return (
      <aside className="flex h-full w-full flex-col border-l border-slate-800 bg-slate-950/95">
        <div className="flex shrink-0 items-start justify-between gap-2 border-b border-slate-800 bg-slate-900/60 p-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold"
                style={{
                  color: subColor,
                  backgroundColor: `${subColor}1f`,
                  border: `1px solid ${subColor}44`,
                }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: subColor }}
                />
                {getSubsystemLabel(selectedComponent.subsystem)}
              </span>
              <span className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                <Layers className="h-2.5 w-2.5" />C{selectedComponent.layer}
              </span>
              <span
                className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide"
                style={{
                  color: riskColor,
                  backgroundColor: `${riskColor}1f`,
                  border: `1px solid ${riskColor}55`,
                }}
              >
                {getRiskLabel(selectedComponent.riskLevel)}
              </span>
              {selectedComponent.modelUrl && (
                <span className="rounded border border-violet-500/40 bg-violet-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-violet-300">
                  GLB
                </span>
              )}
              {selectedComponent.textureUrl && (
                <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-300">
                  TEX
                </span>
              )}
            </div>
            <h2 className="mt-1.5 text-sm font-semibold leading-snug text-slate-100">
              {selectedComponent.name}
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-400">
              {getLayerName(selectedComponent.layer)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onClearSelection();
              onCloseMobile?.();
            }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-700/80 bg-slate-900/60 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Limpar seleção"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-3 text-xs">
          {/* Removed Status Banner */}
          {isRemoved && (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-500/50 bg-amber-950/35 px-3 py-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                REMOVIDA DA BANCADA
              </span>
              <span className="text-[10px] text-amber-200/80">
                Oculta no 3D
              </span>
            </div>
          )}

          {/* Primary Remove / Reinstall + Calibrate Actions */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onToggleRemoveComponent(selectedComponent.id)}
              className={`flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-[13px] font-bold transition-all lg:min-h-[40px] lg:text-xs ${
                isRemoved
                  ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200 hover:border-emerald-400 hover:bg-emerald-500/25 hover:text-white'
                  : 'border-rose-500/50 bg-rose-500/15 text-rose-200 hover:border-rose-400 hover:bg-rose-500/25 hover:text-white'
              }`}
            >
              {isRemoved ? (
                <>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reinstalar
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
              onClick={() => onCalibrateComponent(selectedComponent.id)}
              className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-amber-500/45 bg-amber-500/12 px-2.5 py-2 text-[13px] font-bold text-amber-200 transition-all hover:border-amber-400 hover:bg-amber-500/25 hover:text-white lg:min-h-[40px] lg:text-xs"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Calibrar peça
            </button>
          </div>

          {/* Repair / Upgrade Status, Shape, Dimensions & Dimension Source */}
          <div className="grid grid-cols-1 gap-2">
            <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Upgrade / Reparo
              </span>
              <span
                className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${repairStatus.className}`}
              >
                {repairStatus.label}
              </span>
            </div>

            {selectedComponent.shapeType && (
              <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Geometria 3D
                </span>
                <span className="rounded border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-200">
                  {getShapeTypeLabel(selectedComponent.shapeType)}
                </span>
              </div>
            )}

            <div className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Dimensões (L × A × P)
                </span>
                <span className="font-mono text-[11px] text-slate-200">
                  {selectedComponent.size[0]} × {selectedComponent.size[1]} ×{' '}
                  {selectedComponent.size[2]} cm
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-[10px] text-slate-500">Origem</span>
                <span
                  className={`rounded border px-1.5 py-0.5 text-[9px] font-semibold ${getDimensionSourceBadgeStyle(
                    selectedComponent.dimensionSource
                  )}`}
                >
                  {getDimensionSourceLabel(selectedComponent.dimensionSource)}
                </span>
              </div>
              {selectedComponent.sourceNote && (
                <p className="border-t border-slate-800/80 pt-1.5 text-[10px] leading-snug text-slate-400">
                  {selectedComponent.sourceNote}
                </p>
              )}
            </div>
          </div>

          {/* Part Numbers */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
            <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <Package className="h-3.5 w-3.5 text-cyan-400" />
              Part Number(s) / Referência
            </div>
            <div className="space-y-1.5">
              {selectedComponent.partNumbers.map((pn) => {
                const isCopied = copiedPn === pn;
                return (
                  <div
                    key={pn}
                    className="flex items-center justify-between gap-2 rounded-md border border-slate-800 bg-slate-950 px-2 py-1.5"
                  >
                    <code className="break-all font-mono text-[11px] text-cyan-200">
                      {pn}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopy(pn)}
                      className="shrink-0 rounded p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-cyan-300"
                      title="Copiar Part Number"
                    >
                      {isCopied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bench Alerts / Notes */}
          <div
            className={`rounded-lg border p-2.5 ${
              selectedComponent.riskLevel === 'critical'
                ? 'border-rose-500/50 bg-rose-950/35 text-rose-100'
                : isWarningNote
                ? 'border-amber-500/40 bg-amber-950/25 text-amber-100'
                : 'border-slate-800 bg-slate-900/70 text-slate-200'
            }`}
          >
            <div
              className={`mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider ${
                selectedComponent.riskLevel === 'critical'
                  ? 'text-rose-300'
                  : isWarningNote
                  ? 'text-amber-300'
                  : 'text-slate-400'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Alertas de Bancada
            </div>
            <p className="leading-relaxed">{selectedComponent.notes}</p>
          </div>

          {/* Linked Test Points */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <Crosshair className="h-3.5 w-3.5 text-amber-400" />
                Testes Diretos na Peça
              </div>
              <span className="font-mono text-[10px] text-slate-500">
                {linkedTestPoints.length}
              </span>
            </div>

            {linkedTestPoints.length === 0 ? (
              <p className="text-[11px] text-slate-500">
                Nenhum ponto de teste mapeado diretamente nesta peça. Consulte o
                painel de <strong className="text-slate-400">Ferramentas</strong>{' '}
                para os testes gerais da placa.
              </p>
            ) : (
              <div className="space-y-1.5">
                {linkedTestPoints.map((tp) => (
                  <button
                    key={tp.id}
                    type="button"
                    onClick={() => onFocusTestPoint(tp.id)}
                    className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-2 text-left transition-colors hover:border-amber-400 hover:bg-amber-500/20"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-amber-500 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                          {tp.id}
                        </span>
                        <span className="truncate font-semibold text-amber-100">
                          {tp.name}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate font-mono text-[10px] text-amber-300/80">
                        {tp.tool} • {tp.scale}
                      </p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-amber-300" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Bench Notes persisted per notebook + component */}
          <div className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="comp-bench-notes"
                className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400"
              >
                <NotebookPen className="h-3.5 w-3.5 text-cyan-400" />
                Anotações de Bancada
              </label>
              {savedFeedback && (
                <span className="text-[10px] font-medium text-emerald-400">
                  Salvo
                </span>
              )}
            </div>
            <textarea
              id="comp-bench-notes"
              rows={3}
              value={draftNote}
              onChange={(e) => {
                setDraftNote(e.target.value);
                handlePersistNote(draftMeasuredValue, e.target.value);
              }}
              placeholder="Anote estado físico, parafusos faltando, troca efetuada..."
              className="w-full resize-none rounded-md border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none lg:py-1.5"
            />
          </div>
        </div>
      </aside>
    );
  }

  // ---------- Empty State (Notebook Overview) ----------
  return (
    <aside className="flex h-full w-full flex-col border-l border-slate-800 bg-slate-950/95">
      <div className="flex shrink-0 items-start justify-between gap-2 border-b border-slate-800 bg-slate-900/50 p-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-cyan-400">
            Inspetor Técnico
          </p>
          <h2 className="mt-0.5 text-sm font-semibold text-slate-100">
            {notebook.name}
          </h2>
          <p className="text-[11px] text-slate-400">{notebook.subtitle}</p>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white lg:hidden"
            aria-label="Fechar inspetor"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3 text-xs">
        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2 text-center">
            <p className="font-mono text-base font-bold text-slate-100">
              {notebook.components.length}
            </p>
            <p className="text-[10px] text-slate-500">Peças</p>
          </div>
          <div className="rounded-lg border border-rose-500/30 bg-rose-950/20 p-2 text-center">
            <p className="font-mono text-base font-bold text-rose-400">
              {criticalCount}
            </p>
            <p className="text-[10px] text-rose-300/80">Críticas</p>
          </div>
          <div className="rounded-lg border border-amber-500/30 bg-amber-950/20 p-2 text-center">
            <p className="font-mono text-base font-bold text-amber-400">
              {notebook.testPoints.length}
            </p>
            <p className="text-[10px] text-amber-300/80">Testes TP</p>
          </div>
        </div>

        {/* Hint */}
        <div className="rounded-lg border border-dashed border-slate-700 bg-slate-900/40 p-2.5 text-[11px] leading-relaxed text-slate-400">
          Clique em qualquer peça no <strong className="text-slate-200">3D</strong>{' '}
          ou na lista lateral para inspecionar part numbers, alertas de risco,
          remover/reinstalar ou anotar medições.
        </div>

        {/* Bench Power Preset Summary */}
        <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
              <Zap className="h-3.5 w-3.5" />
              Preset Fonte Assimétrica
            </div>
            <button
              type="button"
              onClick={() =>
                onOpenBenchTools(isUsbC ? 'usbc-pd' : 'power-supply')
              }
              className="text-[10px] font-semibold text-cyan-400 hover:underline"
            >
              Abrir guia
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 font-mono">
            <div className="rounded bg-slate-950 px-2 py-1.5">
              <p className="text-[9px] uppercase text-slate-500">Tensão</p>
              <p className="text-sm font-bold text-slate-100">
                {notebook.benchPowerPreset.voltageV.toFixed(1)}V
              </p>
            </div>
            <div className="rounded bg-slate-950 px-2 py-1.5">
              <p className="text-[9px] uppercase text-slate-500">Limite</p>
              <p className="text-sm font-bold text-slate-100">
                {notebook.benchPowerPreset.currentLimitA.toFixed(2)}A
              </p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            Standby normal:{' '}
            <span className="font-mono text-emerald-300">
              {notebook.benchPowerPreset.standbyNormalMa}
            </span>
          </p>
          {isUsbC && (
            <div className="mt-2 rounded border border-rose-500/40 bg-rose-950/30 p-2 text-[10px] font-medium text-rose-200">
              Exige protocolo USB-C PD 65W — NÃO injetar 20V direto.
            </div>
          )}
        </div>

        {/* Known History / Risks */}
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Histórico &amp; Pontos Críticos
            </span>
            <span className="text-[10px] text-orange-300">
              {highCount} alto risco
            </span>
          </div>
          <ul className="space-y-1.5 text-[11px] text-slate-300">
            {notebook.cons.map((item, i) => (
              <li key={i} className="flex gap-1.5">
                <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-amber-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Curated Teardown Video References */}
        {notebook.videoReferences && notebook.videoReferences.length > 0 && (
          <div className="overflow-hidden rounded-lg border border-slate-800 bg-slate-900/60">
            <button
              type="button"
              onClick={() => setVideosExpanded((v) => !v)}
              className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left transition-colors hover:bg-slate-900"
            >
              <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                <PlayCircle className="h-3.5 w-3.5 text-cyan-400" />
                Vídeos de Referência ({notebook.videoReferences.length})
              </span>
              {videosExpanded ? (
                <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              )}
            </button>
            {videosExpanded && (
              <div className="space-y-1.5 border-t border-slate-800/80 p-2">
                {notebook.videoReferences.map((video) => (
                  <a
                    key={video.url}
                    href={video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block rounded-md border border-slate-800/90 bg-slate-950/70 p-2 transition-colors hover:border-cyan-500/40 hover:bg-slate-900"
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <p className="line-clamp-2 text-[11px] font-semibold leading-snug text-slate-200 group-hover:text-cyan-200">
                        {video.title}
                      </p>
                      <ExternalLink className="mt-0.5 h-3 w-3 shrink-0 text-slate-500 group-hover:text-cyan-400" />
                    </div>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      {video.channel} •{' '}
                      <span className="font-mono text-slate-300">
                        {video.duration}
                      </span>
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-500">
                      {video.focus}
                    </p>
                  </a>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Quick Open Bench Tools */}
        <button
          type="button"
          onClick={() => onOpenBenchTools('multimeter')}
          className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-200 transition-colors hover:border-cyan-400 hover:bg-cyan-500/20 hover:text-white"
        >
          <Wrench className="h-3.5 w-3.5" />
          Abrir Bancada &amp; Ferramentas
        </button>
      </div>
    </aside>
  );
}
