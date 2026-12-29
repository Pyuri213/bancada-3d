'use client';

import { useMemo, useState } from 'react';
import {
  CheckSquare,
  Layers,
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
}: LeftSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<RiskLevel | 'all'>('all');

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
    <aside className="flex h-full w-full flex-col border-r border-slate-800 bg-slate-950/90">
      {/* Sidebar Tabs */}
      <div className="grid shrink-0 grid-cols-3 border-b border-slate-800 bg-slate-900/60 p-1">
        <button
          type="button"
          onClick={() => onTabChange('parts')}
          className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-semibold transition-colors ${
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
          className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-semibold transition-colors ${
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
          className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-semibold transition-colors ${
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
            {/* Search & Risk Filter */}
            <div className="shrink-0 space-y-2 border-b border-slate-800/80 p-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar peça, part number..."
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 py-1.5 pl-8 pr-7 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-500/60 focus:outline-none"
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
                        const subColor = getSubsystemColor(comp.subsystem);
                        const riskColor = getRiskColor(comp.riskLevel);
                        return (
                          <button
                            key={comp.id}
                            type="button"
                            onClick={() => onSelectComponent(comp.id)}
                            className={`flex w-full items-start gap-2 rounded-lg border px-2.5 py-2 text-left transition-all ${
                              isSelected
                                ? 'border-cyan-500/70 bg-cyan-500/12 text-white shadow-[inset_0_0_0_1px_rgba(6,182,212,0.2)]'
                                : 'border-slate-800/80 bg-slate-900/50 text-slate-300 hover:border-slate-700 hover:bg-slate-900 hover:text-slate-100'
                            }`}
                          >
                            <span
                              className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: subColor }}
                              title={getSubsystemLabel(comp.subsystem)}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-1.5">
                                <span className="text-xs font-medium leading-snug">
                                  {comp.name}
                                </span>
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
                              </div>
                              <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-500">
                                <span>{getSubsystemLabel(comp.subsystem)}</span>
                                {comp.upgradeable && (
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
