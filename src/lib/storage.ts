import type {
  AppExperienceMode,
  CalibrationOverridesMap,
  ChecklistProgressMap,
  MeasurementNoteEntry,
  MeasurementNotesMap,
  NotebookSavedState,
  StudioTheme,
} from '@/types/notebook';

const STORAGE_PREFIX = 'bancada-3d:v1';

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function getChecklistKey(notebookId: string): string {
  return `${STORAGE_PREFIX}:checklist:${notebookId}`;
}

function getMeasurementsKey(notebookId: string): string {
  return `${STORAGE_PREFIX}:measurements:${notebookId}`;
}

function safeReadJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or privacy-mode storage errors
  }
}

export function loadChecklistProgress(
  notebookId: string
): ChecklistProgressMap {
  return safeReadJson<ChecklistProgressMap>(getChecklistKey(notebookId), {});
}

export function saveChecklistProgress(
  notebookId: string,
  progress: ChecklistProgressMap
): void {
  safeWriteJson(getChecklistKey(notebookId), progress);
}

export function toggleChecklistStep(
  notebookId: string,
  stepNumber: number
): ChecklistProgressMap {
  const current = loadChecklistProgress(notebookId);
  const key = String(stepNumber);
  const updated: ChecklistProgressMap = {
    ...current,
    [key]: !current[key],
  };
  saveChecklistProgress(notebookId, updated);
  return updated;
}

export function resetChecklistProgress(notebookId: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(getChecklistKey(notebookId));
  } catch {
    // Ignore storage errors
  }
}

export function loadMeasurementNotes(
  notebookId: string
): MeasurementNotesMap {
  return safeReadJson<MeasurementNotesMap>(getMeasurementsKey(notebookId), {});
}

export function saveMeasurementNotes(
  notebookId: string,
  notes: MeasurementNotesMap
): void {
  safeWriteJson(getMeasurementsKey(notebookId), notes);
}

export function setMeasurementNote(
  notebookId: string,
  targetId: string,
  value: string,
  notes?: string
): MeasurementNotesMap {
  const current = loadMeasurementNotes(notebookId);
  const trimmedValue = value.trim();
  const trimmedNotes = notes?.trim();

  const updated: MeasurementNotesMap = { ...current };
  if (!trimmedValue && !trimmedNotes) {
    delete updated[targetId];
  } else {
    const entry: MeasurementNoteEntry = {
      value: trimmedValue,
      ...(trimmedNotes ? { notes: trimmedNotes } : {}),
      updatedAt: new Date().toISOString(),
    };
    updated[targetId] = entry;
  }
  saveMeasurementNotes(notebookId, updated);
  return updated;
}

export function getMeasurementNote(
  notebookId: string,
  targetId: string
): MeasurementNoteEntry | undefined {
  const all = loadMeasurementNotes(notebookId);
  return all[targetId];
}

export function clearMeasurementNotes(notebookId: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(getMeasurementsKey(notebookId));
  } catch {
    // Ignore storage errors
  }
}

export function loadNotebookSavedState(
  notebookId: string
): NotebookSavedState {
  return {
    checklist: loadChecklistProgress(notebookId),
    measurements: loadMeasurementNotes(notebookId),
  };
}

function getRemovedComponentsKey(notebookId: string): string {
  return `${STORAGE_PREFIX}:removed:${notebookId}`;
}

export function loadRemovedComponents(notebookId: string): string[] {
  const data = safeReadJson<unknown>(getRemovedComponentsKey(notebookId), []);
  if (!Array.isArray(data)) return [];
  return data.filter((id): id is string => typeof id === 'string');
}

export function saveRemovedComponents(
  notebookId: string,
  componentIds: string[]
): void {
  const unique = Array.from(new Set(componentIds));
  safeWriteJson(getRemovedComponentsKey(notebookId), unique);
}

export function resetRemovedComponents(notebookId: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(getRemovedComponentsKey(notebookId));
  } catch {
    // Ignore storage errors
  }
}

function getCalibrationKey(notebookId: string): string {
  return `${STORAGE_PREFIX}:calibration:${notebookId}`;
}

export function loadCalibrationOverrides(
  notebookId: string
): CalibrationOverridesMap {
  const data = safeReadJson<unknown>(getCalibrationKey(notebookId), {});
  if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
  return data as CalibrationOverridesMap;
}

export function saveCalibrationOverrides(
  notebookId: string,
  overrides: CalibrationOverridesMap
): void {
  safeWriteJson(getCalibrationKey(notebookId), overrides);
}

export function resetCalibrationOverrides(notebookId: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(getCalibrationKey(notebookId));
  } catch {
    // Ignore storage errors
  }
}

export interface UiPreferences {
  studioTheme: StudioTheme;
  experienceMode: AppExperienceMode;
}

const UI_PREFS_KEY = `${STORAGE_PREFIX}:ui-prefs`;

const DEFAULT_UI_PREFERENCES: UiPreferences = {
  studioTheme: 'light',
  experienceMode: 'guided',
};

export function loadUiPreferences(): UiPreferences {
  const data = safeReadJson<Partial<UiPreferences>>(
    UI_PREFS_KEY,
    DEFAULT_UI_PREFERENCES
  );
  return {
    studioTheme:
      data.studioTheme === 'dark' || data.studioTheme === 'light'
        ? data.studioTheme
        : DEFAULT_UI_PREFERENCES.studioTheme,
    experienceMode:
      data.experienceMode === 'guided' || data.experienceMode === 'technical'
        ? data.experienceMode
        : DEFAULT_UI_PREFERENCES.experienceMode,
  };
}

export function saveUiPreferences(prefs: Partial<UiPreferences>): void {
  const current = loadUiPreferences();
  const next: UiPreferences = {
    studioTheme: prefs.studioTheme ?? current.studioTheme,
    experienceMode: prefs.experienceMode ?? current.experienceMode,
  };
  safeWriteJson(UI_PREFS_KEY, next);
}
