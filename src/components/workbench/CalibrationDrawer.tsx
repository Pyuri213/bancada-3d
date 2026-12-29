'use client';

import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  RotateCcw,
  SlidersHorizontal,
  X,
  Info,
} from 'lucide-react';
import type {
  CalibrationOverridesMap,
  ComponentCalibrationOverride,
  DimensionSource,
  NotebookModel,
  Vec3,
} from '@/types/notebook';
import {
  buildExportableDataset,
  getDimensionSourceLabel,
  getShapeTypeLabel,
} from '@/lib/data';

interface CalibrationDrawerProps {
  open: boolean;
  onClose: () => void;
  baseNotebook: NotebookModel;
  calibratedNotebook: NotebookModel;
  selectedComponentId: string | null;
  onSelectComponent: (id: string) => void;
  overrides: CalibrationOverridesMap;
  allOverridesByNotebook: Record<string, CalibrationOverridesMap>;
  onUpdateOverride: (
    componentId: string,
    patch: ComponentCalibrationOverride
  ) => void;
  onResetComponent: (componentId: string) => void;
  onResetNotebook: () => void;
}

const DIMENSION_SOURCES: DimensionSource[] = [
  'standard',
  'estimated_from_chassis',
  'verified_listing',
];

function AxisRow({
  label,
  value,
  min,
  max,
  step = 0.05,
  colorClass,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  colorClass: string;
  onChange: (next: number) => void;
}) {
  const safeVal = Number.isFinite(value) ? Number(value.toFixed(2)) : 0;

  return (
    <div className="flex items-center gap-2">
      <span
        className={`w-9 shrink-0 font-mono text-[10px] font-bold ${colorClass}`}
      >
        {label}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, safeVal))}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="bench-slider flex-1"
        aria-label={label}
      />
      <input
        type="number"
        step={step}
        min={min}
        max={max}
        value={safeVal}
        onChange={(e) => {
          const parsed = parseFloat(e.target.value);
          if (Number.isFinite(parsed)) {
            onChange(Math.max(min, parsed));
          }
        }}
        className="w-16 shrink-0 rounded-md border border-slate-700 bg-slate-950 px-1.5 py-1 text-right font-mono text-[11px] text-slate-100 focus:border-cyan-500 focus:outline-none"
        aria-label={`${label} valor em cm`}
      />
    </div>
  );
}

export function CalibrationDrawer({
  open,
  onClose,
  baseNotebook,
  calibratedNotebook,
  selectedComponentId,
  onSelectComponent,
  overrides,
  allOverridesByNotebook,
  onUpdateOverride,
  onResetComponent,
  onResetNotebook,
}: CalibrationDrawerProps) {
  const [copiedJson, setCopiedJson] = useState(false);

  const modifiedIds = useMemo(
    () => new Set(Object.keys(overrides)),
    [overrides]
  );

  const activeComponent = useMemo(() => {
    if (selectedComponentId) {
      const found = calibratedNotebook.components.find(
        (c) => c.id === selectedComponentId
      );
      if (found) return found;
    }
    return calibratedNotebook.components[0] ?? null;
  }, [calibratedNotebook.components, selectedComponentId]);

  const baseComponent = useMemo(
    () =>
      activeComponent
        ? baseNotebook.components.find((c) => c.id === activeComponent.id) ??
          null
        : null,
    [baseNotebook.components, activeComponent]
  );

  if (!open) return null;

  const isCurrentModified = activeComponent
    ? modifiedIds.has(activeComponent.id)
    : false;
  const modifiedCount = modifiedIds.size;

  const maxX = Math.max(25, Math.ceil(baseNotebook.dimensionsCm.width * 0.75));
  const maxZ = Math.max(20, Math.ceil(baseNotebook.dimensionsCm.depth * 0.75));

  const handlePosChange = (index: 0 | 1 | 2, val: number) => {
    if (!activeComponent) return;
    const nextPos: Vec3 = [...activeComponent.position] as Vec3;
    nextPos[index] = Number(val.toFixed(2));
    onUpdateOverride(activeComponent.id, { position: nextPos });
  };

  const handleSizeChange = (index: 0 | 1 | 2, val: number) => {
    if (!activeComponent) return;
    const nextSize: Vec3 = [...activeComponent.size] as Vec3;
    nextSize[index] = Math.max(0.05, Number(val.toFixed(2)));
    onUpdateOverride(activeComponent.id, { size: nextSize });
  };

  const effectiveRotation: Vec3 = activeComponent?.rotationOffset ?? [0, 0, 0];

  const handleRotationChange = (index: 0 | 1 | 2, val: number) => {
    if (!activeComponent) return;
    const nextRot: Vec3 = [...effectiveRotation] as Vec3;
    nextRot[index] = Math.max(-180, Math.min(180, Math.round(val)));
    onUpdateOverride(activeComponent.id, { rotationOffset: nextRot });
  };

  const buildJsonString = () => {
    const dataset = buildExportableDataset(allOverridesByNotebook);
    return JSON.stringify(dataset, null, 2);
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(buildJsonString());
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleExportJson = () => {
    const json = buildJsonString();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'notebooks-data.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {/* Subtle backdrop on mobile/tablet */}
      <div
        className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[1px] lg:hidden"
        onClick={onClose}
      />

      <aside
        aria-label="Modo Calibração 3D"
        className="animate-slide-up lg:animate-slide-in-right pb-safe fixed inset-x-0 bottom-0 z-50 flex max-h-[82dvh] flex-col rounded-t-2xl border border-amber-500/40 bg-slate-950/98 shadow-2xl shadow-black/80 lg:inset-y-0 lg:left-auto lg:right-0 lg:w-[340px] lg:max-h-none lg:rounded-none lg:border-y-0 lg:border-r-0 lg:border-l"
      >
        {/* Mobile grab handle */}
        <div className="flex shrink-0 justify-center pt-2 lg:hidden">
          <span className="h-1 w-10 rounded-full bg-slate-700" />
        </div>

        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-800 bg-amber-950/25 px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-500/15 text-amber-300">
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="truncate text-xs font-bold text-slate-100">
                  Modo Calibração
                </h2>
                {modifiedCount > 0 && (
                  <span className="rounded bg-amber-500 px-1.5 py-0.5 font-mono text-[9px] font-bold text-slate-950">
                    {modifiedCount}
                  </span>
                )}
              </div>
              <p className="truncate text-[10px] text-amber-200/80">
                {calibratedNotebook.name} • Ajuste ao vivo (cm)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Fechar calibração"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-3 overflow-y-auto p-3.5 text-xs">
          {/* Priority order banner */}
          <div className="flex items-start gap-2 rounded-lg border border-cyan-500/30 bg-cyan-950/20 p-2.5 text-[10px] leading-relaxed text-cyan-200">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
            <p>
              <strong>Ordem recomendada:</strong> Bateria → Placa-Mãe → Teclado
              → Cooler/Dissipador → Flats.
            </p>
          </div>

          {/* Component Picker */}
          <div className="space-y-1">
            <label
              htmlFor="calib-comp-select"
              className="text-[10px] font-bold uppercase tracking-wider text-slate-400"
            >
              Peça em Calibração
            </label>
            <select
              id="calib-comp-select"
              value={activeComponent?.id ?? ''}
              onChange={(e) => onSelectComponent(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
            >
              {calibratedNotebook.components.map((comp) => (
                <option key={comp.id} value={comp.id}>
                  {modifiedIds.has(comp.id) ? '● ' : ''}
                  [C{comp.layer}] {comp.name}
                </option>
              ))}
            </select>
            {activeComponent && (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[10px] text-slate-400">
                <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-cyan-300">
                  {getShapeTypeLabel(activeComponent.shapeType)}
                </span>
                <span className="font-mono text-slate-500">
                  id: {activeComponent.id}
                </span>
                {isCurrentModified && (
                  <span className="ml-auto rounded bg-amber-500/20 px-1.5 py-0.5 font-semibold text-amber-300">
                    Modificada
                  </span>
                )}
              </div>
            )}
          </div>

          {activeComponent && (
            <>
              {/* Position sliders */}
              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                    Posição (cm)
                  </span>
                  {baseComponent && (
                    <span className="font-mono text-[9px] text-slate-500">
                      Orig: [{baseComponent.position.join(', ')}]
                    </span>
                  )}
                </div>
                <AxisRow
                  label="X"
                  value={activeComponent.position[0]}
                  min={-maxX}
                  max={maxX}
                  colorClass="text-rose-400"
                  onChange={(v) => handlePosChange(0, v)}
                />
                <AxisRow
                  label="Y"
                  value={activeComponent.position[1]}
                  min={-2}
                  max={20}
                  colorClass="text-emerald-400"
                  onChange={(v) => handlePosChange(1, v)}
                />
                <AxisRow
                  label="Z"
                  value={activeComponent.position[2]}
                  min={-maxZ}
                  max={maxZ}
                  colorClass="text-blue-400"
                  onChange={(v) => handlePosChange(2, v)}
                />
              </div>

              {/* Size sliders */}
              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                    Tamanho (cm)
                  </span>
                  {baseComponent && (
                    <span className="font-mono text-[9px] text-slate-500">
                      Orig: [{baseComponent.size.join(', ')}]
                    </span>
                  )}
                </div>
                <AxisRow
                  label="L (W)"
                  value={activeComponent.size[0]}
                  min={0.05}
                  max={42}
                  colorClass="text-cyan-400"
                  onChange={(v) => handleSizeChange(0, v)}
                />
                <AxisRow
                  label="A (H)"
                  value={activeComponent.size[1]}
                  min={0.05}
                  max={28}
                  colorClass="text-amber-400"
                  onChange={(v) => handleSizeChange(1, v)}
                />
                <AxisRow
                  label="P (D)"
                  value={activeComponent.size[2]}
                  min={0.05}
                  max={30}
                  colorClass="text-violet-400"
                  onChange={(v) => handleSizeChange(2, v)}
                />
              </div>

              {/* Rotation sliders (deg) */}
              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                    Rotação (°)
                  </span>
                  {baseComponent?.rotationOffset && (
                    <span className="font-mono text-[9px] text-slate-500">
                      Orig: [{baseComponent.rotationOffset.join(', ')}]
                    </span>
                  )}
                </div>
                <p className="text-[10px] leading-snug text-slate-400">
                  Útil para alinhar eixo de arquivos <code className="font-mono text-cyan-300">.glb</code> gerados por IA
                </p>
                <AxisRow
                  label="RX"
                  value={effectiveRotation[0]}
                  min={-180}
                  max={180}
                  step={1}
                  colorClass="text-rose-400"
                  onChange={(v) => handleRotationChange(0, v)}
                />
                <AxisRow
                  label="RY"
                  value={effectiveRotation[1]}
                  min={-180}
                  max={180}
                  step={1}
                  colorClass="text-emerald-400"
                  onChange={(v) => handleRotationChange(1, v)}
                />
                <AxisRow
                  label="RZ"
                  value={effectiveRotation[2]}
                  min={-180}
                  max={180}
                  step={1}
                  colorClass="text-sky-400"
                  onChange={(v) => handleRotationChange(2, v)}
                />
              </div>

              {/* Dimension Source & Note */}
              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                <label
                  htmlFor="calib-source-select"
                  className="block text-[10px] font-bold uppercase tracking-wider text-slate-300"
                >
                  Origem da Medida
                </label>
                <select
                  id="calib-source-select"
                  value={
                    activeComponent.dimensionSource ?? 'estimated_from_chassis'
                  }
                  onChange={(e) =>
                    onUpdateOverride(activeComponent.id, {
                      dimensionSource: e.target.value as DimensionSource,
                    })
                  }
                  className="w-full rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                >
                  {DIMENSION_SOURCES.map((src) => (
                    <option key={src} value={src}>
                      {getDimensionSourceLabel(src)}
                    </option>
                  ))}
                </select>

                <label
                  htmlFor="calib-source-note"
                  className="block pt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400"
                >
                  Nota / Anúncio de Referência
                </label>
                <textarea
                  id="calib-source-note"
                  rows={2}
                  value={activeComponent.sourceNote ?? ''}
                  onChange={(e) =>
                    onUpdateOverride(activeComponent.id, {
                      sourceNote: e.target.value,
                    })
                  }
                  placeholder="Ex.: Mercado Livre: bateria M5Y1K 27 × 4 × 2 cm"
                  className="w-full resize-none rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-600 focus:border-amber-500 focus:outline-none"
                />
              </div>

              {/* Per-part / per-model reset */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={!isCurrentModified}
                  onClick={() => onResetComponent(activeComponent.id)}
                  className="flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-[11px] font-medium text-slate-300 transition-colors hover:border-amber-500/50 hover:text-amber-200 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Resetar peça
                </button>
                <button
                  type="button"
                  disabled={modifiedCount === 0}
                  onClick={onResetNotebook}
                  className="flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-[11px] font-medium text-slate-300 transition-colors hover:border-rose-500/50 hover:text-rose-200 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Resetar modelo
                </button>
              </div>
            </>
          )}
        </div>

        {/* Footer Export Actions */}
        <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-slate-800 bg-slate-900/70 p-3">
          <button
            type="button"
            onClick={handleCopyJson}
            className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-500/50 hover:text-white"
          >
            {copiedJson ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copiado!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copiar JSON
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-amber-500/60 bg-amber-500/20 px-3 py-1.5 text-xs font-semibold text-amber-100 transition-colors hover:border-amber-400 hover:bg-amber-500/30 hover:text-white"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar JSON
          </button>
        </div>
      </aside>
    </>
  );
}
