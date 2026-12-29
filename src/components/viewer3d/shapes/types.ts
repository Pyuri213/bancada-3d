'use client';

import type React from 'react';
import type { NotebookComponent, ViewMode } from '@/types/notebook';

export type ResolvedShapeType =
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

export interface ShapeVisualStyle {
  color: string;
  emissive: string;
  emissiveIntensity: number;
  opacity: number;
  transparent: boolean;
  depthWrite: boolean;
  metalness: number;
  roughness: number;
  edgeColor: string;
  edgeOpacity: number;
}

export interface ShapeProps {
  component: NotebookComponent;
  notebookId: string;
  size: [number, number, number];
  mainMaterial: React.ReactElement;
  viewMode: ViewMode;
  style: ShapeVisualStyle;
  fanSpinEnabled?: boolean;
  experienceMode?: 'guided' | 'technical';
  studioTheme?: 'dark' | 'light';
  isDimmed?: boolean;
}

export function getComponentShapeType(c: NotebookComponent): ResolvedShapeType {
  const explicit = (c as NotebookComponent & { shapeType?: string }).shapeType;
  if (explicit) {
    return explicit as ResolvedShapeType;
  }

  const id = c.id.toLowerCase();
  const name = c.name.toLowerCase();

  if (c.subsystem === 'flats') return 'flat_cable';
  if (c.subsystem === 'display') return 'display';
  if (id.includes('hinge') || name.includes('dobradi')) return 'hinge';
  if (id.includes('touchpad') || name.includes('touchpad')) return 'touchpad';

  if (c.subsystem === 'thermal') {
    if (
      id.includes('cool') ||
      id.includes('fan') ||
      name.includes('cooler') ||
      name.includes('ventoinha')
    ) {
      return 'fan';
    }
    return 'heatpipe';
  }

  if (c.subsystem === 'logic') {
    if (
      id.includes('mobo') ||
      name.includes('placa-mãe') ||
      name.includes('system board')
    ) {
      return 'motherboard';
    }
    if (id.includes('cpu') || name.includes('cpu')) return 'other';
    return 'power_board';
  }

  if (c.subsystem === 'memory') return 'ram';

  if (c.subsystem === 'storage') {
    if (id.includes('nvme') || name.includes('nvme') || name.includes('m.2')) {
      return 'ssd_m2';
    }
    if (id.includes('odd') || name.includes('dvd') || name.includes('caddy')) {
      return 'odd_drive';
    }
    return 'ssd_25';
  }

  if (c.subsystem === 'power') {
    if (id.includes('bat') || name.includes('bateria')) return 'battery';
    if (id.includes('usb') || name.includes('usb-c')) return 'usbc_port';
    return 'dc_jack';
  }

  if (c.subsystem === 'interface') {
    if (
      id.includes('palmrest') ||
      name.includes('palmrest') ||
      name.includes('chassi superior')
    ) {
      return 'palmrest';
    }
    if (id.includes('power') || name.includes('power') || name.includes('ls-')) {
      return 'power_board';
    }
    if (id.includes('key') || id.includes('kb') || name.includes('teclado')) {
      return 'keyboard';
    }
    return 'power_board';
  }

  return 'chassis';
}
