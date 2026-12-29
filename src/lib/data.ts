import rawData from '../../data/notebooks-data.json';
import type {
  CoordinateSystem,
  ExplodePreset,
  LayerIndex,
  NotebookComponent,
  NotebookModel,
  NotebooksDataset,
  RiskLevel,
  SubsystemKey,
  SubsystemsMap,
  TestPoint,
} from '@/types/notebook';

export const notebooksData = rawData as NotebooksDataset;

export const notebooks: NotebookModel[] = notebooksData.notebooks;

export const subsystems: SubsystemsMap = notebooksData.subsystems;

export const coordinateSystem: CoordinateSystem =
  notebooksData.coordinateSystem;

export const LAYER_NAMES: Record<LayerIndex, string> = {
  0: 'Base Inferior & Acesso Rápido',
  1: 'Energia, RAM & Armazenamento',
  2: 'Placa-Mãe & Sistema Térmico',
  3: 'Interface Superior (Palmrest)',
  4: 'Conjunto de Tela & Dobradiças',
};

export const EXPLODE_PRESET_VALUES: Record<ExplodePreset, number> = {
  assembled: 0,
  maintenance: 0.45,
  exploded: 1,
};

export const EXPLODE_STEP_CM = 4.5;

export function getNotebookById(id: string): NotebookModel | undefined {
  return notebooks.find((nb) => nb.id === id);
}

export function getLayerName(layer: LayerIndex | number): string {
  return LAYER_NAMES[layer as LayerIndex] ?? `Camada ${layer}`;
}

export function getSubsystemColor(subsystem: SubsystemKey): string {
  return subsystems[subsystem]?.color ?? '#64748b';
}

export function getSubsystemLabel(subsystem: SubsystemKey): string {
  return subsystems[subsystem]?.label ?? subsystem;
}

export function getRiskLabel(risk: RiskLevel): string {
  switch (risk) {
    case 'low':
      return 'Baixo';
    case 'medium':
      return 'Médio';
    case 'high':
      return 'Alto';
    case 'critical':
      return 'Crítico';
  }
}

export function getRiskColor(risk: RiskLevel): string {
  switch (risk) {
    case 'low':
      return '#10b981';
    case 'medium':
      return '#eab308';
    case 'high':
      return '#f97316';
    case 'critical':
      return '#ef4444';
  }
}

export function getComponentsByLayer(
  notebook: NotebookModel,
  layer: LayerIndex
): NotebookComponent[] {
  return notebook.components.filter((c) => c.layer === layer);
}

export function getTestPointsForComponent(
  notebook: NotebookModel,
  componentId: string
): TestPoint[] {
  return notebook.testPoints.filter((tp) => tp.componentId === componentId);
}

export function computeExplodedY(
  baseY: number,
  layer: number,
  explodeFactor: number
): number {
  return baseY + layer * explodeFactor * EXPLODE_STEP_CM;
}
