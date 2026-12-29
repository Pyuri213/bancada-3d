import rawData from '../../data/notebooks-data.json';
import type {
  CalibrationOverridesMap,
  CoordinateSystem,
  DimensionSource,
  ExplodePreset,
  FriendlyComponentGuide,
  LayerIndex,
  NotebookComponent,
  NotebookModel,
  NotebooksDataset,
  RiskLevel,
  ShapeType,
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

export const STAGGERED_LAYER_RANGES: Record<LayerIndex, [number, number]> = {
  0: [0.0, 0.3],
  1: [0.15, 0.55],
  2: [0.3, 0.75],
  3: [0.45, 0.9],
  4: [0.55, 1.0],
};

function smoothstep01(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

export function computeStaggeredExplodedY(
  baseY: number,
  layer: LayerIndex | number,
  explodeFactor: number
): number {
  const clampedLayer = Math.max(0, Math.min(4, Math.round(layer))) as LayerIndex;
  const [start, end] = STAGGERED_LAYER_RANGES[clampedLayer];
  const localT = (explodeFactor - start) / (end - start);
  const eased = smoothstep01(localT);
  return baseY + clampedLayer * eased * EXPLODE_STEP_CM;
}

export function getFriendlyFallback(
  component: NotebookComponent
): FriendlyComponentGuide {
  if (component.friendly) return component.friendly;
  return {
    whatItDoes:
      component.notes ||
      `Componente interno do subsistema ${getSubsystemLabel(component.subsystem)}.`,
    upgradeText: component.upgradeable
      ? 'Peça modular: pode ser substituída ou melhorada com o notebook desligado.'
      : 'Peça estrutural ou fixa: normalmente só se troca em caso de defeito.',
    careTip:
      component.riskLevel === 'critical' || component.riskLevel === 'high'
        ? 'Tenha cuidado extra ao manusear e desligue a energia antes de tocar.'
        : 'Manuseie com cuidado e guarde os parafusos separados por tamanho.',
  };
}

const DIMENSION_SOURCE_LABELS: Record<DimensionSource, string> = {
  standard: 'Padrão Real',
  estimated_from_chassis: 'Estimado pelo Chassi',
  verified_listing: 'Anúncio Verificado',
};

const SHAPE_TYPE_LABELS: Record<ShapeType, string> = {
  chassis: 'Chassi / Tampa',
  motherboard: 'Placa-Mãe (PCB)',
  fan: 'Ventoinha / Cooler',
  heatpipe: 'Dissipador / Heatpipe',
  ram: 'Memória SO-DIMM',
  ssd_25: 'SSD / HD 2.5" SATA',
  ssd_m2: 'SSD M.2 2280 NVMe',
  battery: 'Bateria',
  keyboard: 'Teclado',
  flat_cable: 'Cabo Flat / ZIF',
  dc_jack: 'DC Jack',
  usbc_port: 'Portas USB-C / TB3',
  hinge: 'Dobradiça',
  display: 'Tela / Painel',
  power_board: 'Placa Power Auxiliar',
  odd_drive: 'Drive DVD / Caddy',
  touchpad: 'Touchpad',
  palmrest: 'Palmrest',
  other: 'Componente',
};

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

export function getDimensionSourceLabel(source?: DimensionSource): string {
  if (!source) return 'Estimado pelo Chassi';
  return DIMENSION_SOURCE_LABELS[source] ?? source;
}

export function getShapeTypeLabel(shape?: ShapeType): string {
  if (!shape) return 'Componente';
  return SHAPE_TYPE_LABELS[shape] ?? shape;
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

export function applyCalibrationOverrides(
  notebook: NotebookModel,
  overrides: CalibrationOverridesMap
): NotebookModel {
  if (!overrides || Object.keys(overrides).length === 0) {
    return notebook;
  }

  return {
    ...notebook,
    components: notebook.components.map((component) => {
      const override = overrides[component.id];
      if (!override) return component;
      return {
        ...component,
        position: override.position ?? component.position,
        size: override.size ?? component.size,
        rotationOffset:
          override.rotationOffset !== undefined
            ? override.rotationOffset
            : component.rotationOffset,
        dimensionSource: override.dimensionSource ?? component.dimensionSource,
        sourceNote:
          override.sourceNote !== undefined
            ? override.sourceNote
            : component.sourceNote,
      };
    }),
  };
}

export function buildExportableDataset(
  allOverrides: Record<string, CalibrationOverridesMap>
): NotebooksDataset {
  return {
    ...notebooksData,
    notebooks: notebooksData.notebooks.map((nb) =>
      applyCalibrationOverrides(nb, allOverrides[nb.id] ?? {})
    ),
  };
}
