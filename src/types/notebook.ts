export type SubsystemKey =
  | 'structure'
  | 'power'
  | 'logic'
  | 'memory'
  | 'storage'
  | 'thermal'
  | 'interface'
  | 'flats'
  | 'display';

export type LayerIndex = 0 | 1 | 2 | 3 | 4;

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export type Vec3 = [number, number, number];

export type DimensionSource =
  | 'standard'
  | 'estimated_from_chassis'
  | 'verified_listing';

export type AppExperienceMode = 'guided' | 'technical';

export type StudioTheme = 'dark' | 'light';

export type ChassisFinish = 'aluminum_cnc' | 'matte_plastic' | 'classic_thick';

export interface FriendlyComponentGuide {
  whatItDoes: string;
  upgradeText: string;
  careTip: string;
}

export type ShapeType =
  | 'chassis'
  | 'motherboard'
  | 'fan'
  | 'heatpipe'
  | 'ram'
  | 'ssd_25'
  | 'ssd_m2'
  | 'battery'
  | 'keyboard'
  | 'flat_cable'
  | 'dc_jack'
  | 'usbc_port'
  | 'hinge'
  | 'display'
  | 'power_board'
  | 'odd_drive'
  | 'touchpad'
  | 'palmrest'
  | 'other';

export interface VideoReference {
  title: string;
  channel: string;
  duration: string;
  url: string;
  focus: string;
}

export interface ComponentCalibrationOverride {
  position?: Vec3;
  size?: Vec3;
  rotationOffset?: Vec3;
  dimensionSource?: DimensionSource;
  sourceNote?: string;
}

export type CalibrationOverridesMap = Record<
  string,
  ComponentCalibrationOverride
>;

export interface CoordinateSystem {
  units: string;
  axes: {
    X: string;
    Y: string;
    Z: string;
  };
  explodedFormula: string;
}

export interface SubsystemMeta {
  label: string;
  color: string;
}

export type SubsystemsMap = Record<SubsystemKey, SubsystemMeta>;

export interface NotebookDimensions {
  width: number;
  depth: number;
  height: number;
}

export interface NotebookSpecs {
  cpu: string;
  ram: string;
  storage: string;
  display: string;
  powerInput: string;
  toolsRequired: string[];
}

export interface BenchPowerPreset {
  voltageV: number;
  currentLimitA: number;
  shortTestVoltageV: number;
  shortTestCurrentA: number;
  standbyNormalMa: string;
  notes: string;
}

export interface NotebookComponent {
  id: string;
  name: string;
  layer: LayerIndex;
  subsystem: SubsystemKey;
  position: Vec3;
  size: Vec3;
  partNumbers: string[];
  riskLevel: RiskLevel;
  upgradeable: boolean;
  notes: string;
  shapeType?: ShapeType;
  dimensionSource?: DimensionSource;
  sourceNote?: string;
  friendly?: FriendlyComponentGuide;
  textureUrl?: string;
  modelUrl?: string;
  rotationOffset?: Vec3;
}

export interface TestPoint {
  id: string;
  componentId: string;
  name: string;
  tool: string;
  scale: string;
  blackProbe: string;
  redProbe: string;
  expectedOk: string;
  faultIndication: string;
  position: Vec3;
}

export interface DisassemblyStep {
  step: number;
  text: string;
  critical: boolean;
}

export interface DiagnosticTree {
  symptom: string;
  steps: string[];
}

export interface NotebookModel {
  id: string;
  name: string;
  subtitle: string;
  dimensionsCm: NotebookDimensions;
  specs: NotebookSpecs;
  benchPowerPreset: BenchPowerPreset;
  pros: string[];
  cons: string[];
  components: NotebookComponent[];
  testPoints: TestPoint[];
  disassemblyChecklist: DisassemblyStep[];
  diagnosticTrees: DiagnosticTree[];
  videoReferences?: VideoReference[];
  hingeMaxAngleDeg?: number;
  hasTouchGlass?: boolean;
  chassisFinish?: ChassisFinish;
  serviceManualUrl?: string;
}

export interface NotebooksDataset {
  schemaVersion: string;
  coordinateSystem: CoordinateSystem;
  subsystems: SubsystemsMap;
  notebooks: NotebookModel[];
}

/* ---------- UI State Types ---------- */

export type ViewMode = 'normal' | 'xray' | 'risk' | 'testpoints';

export type ExplodePreset = 'assembled' | 'maintenance' | 'exploded';

export type BenchToolTab = 'multimeter' | 'power-supply' | 'bios-tools';

export type SidebarTab =
  | 'inspector'
  | 'bench'
  | 'diagnostics'
  | 'checklist';

export interface ChecklistProgressMap {
  [stepNumber: string]: boolean;
}

export interface MeasurementNoteEntry {
  value: string;
  notes?: string;
  updatedAt: string;
}

export interface MeasurementNotesMap {
  [targetId: string]: MeasurementNoteEntry;
}

export interface NotebookSavedState {
  checklist: ChecklistProgressMap;
  measurements: MeasurementNotesMap;
}
