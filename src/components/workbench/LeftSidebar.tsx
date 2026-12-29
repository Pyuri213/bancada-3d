'use client';

import { useMemo, useState } from 'react';
import {
  CheckSquare,
  Layers,
  PackageMinus,
  RotateCcw,
  Search,
  Stethoscope,
  X,
} from 'lucide-react';
import type {
  ChecklistProgressMap,
  LayerIndex,
  NotebookModel,
  RiskLevel,
} from '@/types/notebook';
import {
  getLayerName,
  getRiskColor,
  getRiskLabel,
  getSubsystemColor,
  getSubsystemLabel,
} from '@/lib/data';
import { DisassemblyChecklistPanel } from './DisassemblyChecklistPanel';
import { DiagnosticTreePanel } from './DiagnosticTreePanel';

export type LeftSidebarTab = 'parts' | 'checklist' | 'diagnostics';

interface LeftSidebarProps {
  notebook: NotebookModel;
  activeTab: LeftSidebarTab;
  onTabChange: (tab: LeftSidebarTab) => void;
  selectedComponentId: string | null;
  onSelectComponent: (id: string) => void;
  onFocusTestPoint: (testPointId: string) => void;
  checklistProgress: ChecklistProgressMap;
  onToggleChecklistStep: (stepNumber: number) => void;
  onResetChecklist: () => void;
  removedComponentIds: string[];
  onToggleRemoveComponent: (componentId: string) => void;
  onRestoreAllComponents: () => void;
  onCloseMobile?: () => void;
}

const LAYERS: LayerIndex[] = [0, 1, 2, 3, 4];

const RISK_FILTERS: Array<{ value: RiskLevel | 'all'; label: string }> = [
  { value: 'all', label: 'Todos' },
  { value: 'critical', label: 'Crítico' },
  { value: 'high', label: 'Alto' },
  { value: 'medium', label: 'Médio' },
  { value: 'low', label: 'Baixo' },
];

export function LeftSidebar({
  notebook,
  activeTab,
  onTabChange,
  selectedComponentId,
  onSelectComponent,
  onFocusTestPoint,
  checklistProgress,
  onToggleChecklistStep,
  onResetChecklist,
  removedComponentIds,
  onToggleRemoveComponent,
  onRestoreAllComponents,
  onCloseMobile,
}: LeftSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<RiskLevel | 'all'>('all');

  const removedSet = useMemo(
    () => new Set(removedComponentIds),
    [removedComponentIds]
  );

  const checklistDoneCount = notebook.disassemblyChecklist.filter((s) =>
    Boolean(checklistProgress[String(s.step)])
  ).length;

  const groupedByLayer = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LAYERS.map((layer) => {
      const items = notebook.components.filter((c) => {
        if (c.layer !== layer) return false;
        if (riskFilter !== 'all' && c.riskLevel !== riskFilter) return false;
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          getSubsystemLabel(c.subsystem).toLowerCase().includes(q) ||
          c.partNumbers.some((pn) => pn.toLowerCase().includes(q)) ||
          c.notes.toLowerCase().includes(q)
        );
      });
      return { layer, items };
    }).filter((group) => group.items.length > 0);
  }, [notebook.components, searchQuery, riskFilter]);

  const totalFiltered = groupedByLayer.reduce(
    (sum, g) => sum + g.items.length,
    0
  );

  return (
    <aside className="flex h-full w-full flex-col border-r border-slate-800 bg-slate-950/95">
      {/* Mobile Header with close button */}
      {onCloseMobile && (
        <div className="flex shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900/80 px-3 py-2.5 lg:hidden">
          <span className="text-sm font-semibold text-slate-100">
            {notebook.name}
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white"
            aria-label="Fechar painel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Sidebar Tabs */}
      <div className="grid shrink-0 grid-cols-3 border-b border-slate-800 bg-slate-900/60 p-1">
        <button
          type="button"
          onClick={() => onTabChange('parts')}
          className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-semibold transition-colors lg:min-h-0 ${
            activeTab === 'parts'
              ? 'bg-slate-800 text-cyan-300 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Peças</span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('checklist')}
          className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-semibold transition-colors lg:min-h-0 ${
            activeTab === 'checklist'
              ? 'bg-slate-800 text-cyan-300 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <CheckSquare className="h-3.5 w-3.5" />
          <span>Checklist</span>
          <span className="font-mono text-[10px] text-slate-500">
            {checklistDoneCount}/{notebook.disassemblyChecklist.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('diagnostics')}
          className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-semibold transition-colors lg:min-h-0 ${
            activeTab === 'diagnostics'
              ? 'bg-slate-800 text-cyan-300 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Stethoscope className="h-3.5 w-3.5" />
          <span>Diagnóst.</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="min-h-0 flex-1 overflow-hidden">
        {activeTab === 'parts' && (
          <div className="flex h-full flex-col">
            {/* Restore All Banner when any component is removed */}
            {removedComponentIds.length > 0 && (
              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-amber-500/35 bg-amber-950/35 px-3 py-2">
                <span className="text-[11px] font-medium text-amber-200">
                  <strong>{removedComponentIds.length}</strong>{' '}
                  {removedComponentIds.length === 1
                    ? 'peça removida'
                    : 'peças removidas'}
                </span>
                <button
                  type="button"
                  onClick={onRestoreAllComponents}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-emerald-500/50 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 transition-colors hover:border-emerald-400 hover:bg-emerald-500/25 hover:text-white lg:min-h-0"
                >
                  <RotateCcw className="h-3 w-3" />
                  Restaurar todas ({removedComponentIds.length})
                </button>
              </div>
            )}

            {/* Search & Risk Filter */}
            <div className="shrink-0 space-y-2 border-b border-slate-800/80 p-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar peça, part number..."
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 py-2.5 pl-8 pr-7 text-[13px] text-slate-100 placeholder:text-slate-500 focus:border-cyan-500/60 focus:outline-none lg:py-1.5 lg:text-xs"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200"
                    aria-label="Limpar busca"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1">
                {RISK_FILTERS.map((f) => {
                  const active = riskFilter === f.value;
                  return (
                    <button
                      key={f.value}
                      type="button"
                      onClick={() => setRiskFilter(f.value)}
                      className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                        active
                          ? 'border-cyan-500/60 bg-cyan-500/15 text-cyan-200'
                          : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
                <span className="ml-auto self-center font-mono text-[10px] text-slate-500">
                  {totalFiltered} itens
                </span>
              </div>
            </div>

            {/* Grouped Component List */}
            <div className="flex-1 space-y-3 overflow-y-auto p-2.5">
              {groupedByLayer.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-800 p-4 text-center text-xs text-slate-500">
                  Nenhuma peça encontrada com esse filtro.
                </div>
              ) : (
                groupedByLayer.map(({ layer, items }) => (
                  <section key={layer}>
                    <div className="mb-1.5 flex items-center gap-1.5 px-1">
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[9px] font-bold text-cyan-400">
                        C{layer}
                      </span>
                      <h4 className="truncate text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        {getLayerName(layer)}
                      </h4>
                    </div>

                    <div className="space-y-1">
                      {items.map((comp) => {
                        const isSelected = comp.id === selectedComponentId;
                        const isRemoved = removedSet.has(comp.id);
                        const subColor = getSubsystemColor(comp.subsystem);
                        const riskColor = getRiskColor(comp.riskLevel);
                        return (
                          <div
                            key={comp.id}
                            className={`flex items-center gap-1 rounded-lg border transition-all ${
                              isSelected
                                ? 'border-cyan-500/70 bg-cyan-500/12 shadow-[inset_0_0_0_1px_rgba(6,182,212,0.2)]'
                                : isRemoved
                                ? 'border-dashed border-slate-800 bg-slate-950/60 opacity-70 hover:border-slate-700'
                                : 'border-slate-800/80 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-900'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => onSelectComponent(comp.id)}
                              className="flex min-w-0 flex-1 items-start gap-2 px-2.5 py-2 text-left"
                            >
                              <span
                                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                                  isRemoved ? 'opacity-40' : ''
                                }`}
                                style={{ backgroundColor: subColor }}
                                title={getSubsystemLabel(comp.subsystem)}
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-1.5">
                                  <span
                                    className={`text-xs font-medium leading-snug ${
                                      isRemoved
                                        ? 'text-slate-500 line-through decoration-slate-600'
                                        : isSelected
                                        ? 'text-white'
                                        : 'text-slate-200'
                                    }`}
                                  >
                                    {comp.name}
                                  </span>
                                  {isRemoved ? (
                                    <span className="mt-0.5 shrink-0 rounded border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-300">
                                      Removida
                                    </span>
                                  ) : (
                                    <span
                                      className="mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide"
                                      style={{
                                        color: riskColor,
                                        backgroundColor: `${riskColor}1f`,
                                        border: `1px solid ${riskColor}44`,
                                      }}
                                    >
                                      {getRiskLabel(comp.riskLevel)}
                                    </span>
                                  )}
                                </div>
                                <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-500">
                                  <span>{getSubsystemLabel(comp.subsystem)}</span>
                                  {comp.upgradeable && !isRemoved && (
                                    <>
                                      <span>•</span>
                                      <span className="text-emerald-400/90">
                                        Modular
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </button>

                            <button
                              type="button"
                              onClick={() => onToggleRemoveComponent(comp.id)}
                              className={`mr-1.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-md border transition-colors lg:h-7 lg:w-7 ${
                                isRemoved
                                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:border-emerald-400 hover:bg-emerald-500/25 hover:text-white'
                                  : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-300'
                              }`}
                              title={
                                isRemoved ? 'Reinstalar peça' : 'Remover peça'
                              }
                              aria-label={
                                isRemoved
                                  ? `Reinstalar ${comp.name}`
                                  : `Remover ${comp.name}`
                              }
                            >
                              {isRemoved ? (
                                <RotateCcw className="h-3.5 w-3.5" />
                              ) : (
                                <PackageMinus className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'checklist' && (
          <DisassemblyChecklistPanel
            notebookName={notebook.name}
            steps={notebook.disassemblyChecklist}
            progress={checklistProgress}
            onToggleStep={onToggleChecklistStep}
            onReset={onResetChecklist}
          />
        )}

        {activeTab === 'diagnostics' && (
          <DiagnosticTreePanel
            trees={notebook.diagnosticTrees}
            testPoints={notebook.testPoints}
            onFocusTestPoint={onFocusTestPoint}
          />
        )}
      </div>
    </aside>
  );
}
