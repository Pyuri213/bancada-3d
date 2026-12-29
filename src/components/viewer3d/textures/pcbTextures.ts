'use client';

import * as THREE from 'three';

const pcbCache = new Map<string, THREE.CanvasTexture>();
let brushedMetalCache: THREE.CanvasTexture | null = null;

interface PcbPalette {
  base: string;
  baseDark: string;
  trace: string;
  traceBright: string;
  silkscreen: string;
  copper: string;
  label: string;
  sublabel: string;
}

function getPcbPalette(notebookId: string): PcbPalette {
  switch (notebookId) {
    case 'asus-x550l':
      return {
        base: '#166534',
        baseDark: '#14532d',
        trace: '#1e7e43',
        traceBright: '#2f9d59',
        silkscreen: 'rgba(240, 255, 244, 0.92)',
        copper: '#d4a353',
        label: 'ASUS X550LD',
        sublabel: 'MAIN BOARD REV. 2.0  PCB MADE IN CHINA',
      };
    case 'dell-inspiron-5558':
      return {
        base: '#0a4f38',
        baseDark: '#052c1f',
        trace: '#127353',
        traceBright: '#229972',
        silkscreen: 'rgba(235, 255, 246, 0.9)',
        copper: '#d9aa4e',
        label: 'AAL10 LA-B843P',
        sublabel: 'REV: 1.0(A00)  2015-03-10',
      };
    case 'lenovo-g450':
      return {
        base: '#164d2a',
        baseDark: '#0a2915',
        trace: '#21703e',
        traceBright: '#329656',
        silkscreen: 'rgba(240, 255, 240, 0.88)',
        copper: '#d8a24a',
        label: 'KIWA5 LA-5081P',
        sublabel: 'COMPAL  REV: 1.0',
      };
    case 'hp-elitebook-x360-1030-g3':
      return {
        base: '#161b22',
        baseDark: '#0b0e12',
        trace: '#252e3a',
        traceBright: '#3b4a5d',
        silkscreen: 'rgba(226, 232, 240, 0.85)',
        copper: '#c9a255',
        label: 'HP 1030 G3',
        sublabel: 'L31888-001  UMA CNC',
      };
    default:
      return {
        base: '#0d4a3e',
        baseDark: '#062620',
        trace: '#166e5d',
        traceBright: '#28947f',
        silkscreen: 'rgba(230, 250, 245, 0.85)',
        copper: '#d4a353',
        label: 'MAINBOARD',
        sublabel: 'REV 1.0',
      };
  }
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function getPcbTexture(notebookId: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const existing = pcbCache.get(notebookId);
  if (existing) return existing;

  const palette = getPcbPalette(notebookId);
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, palette.base);
  grad.addColorStop(0.5, palette.baseDark);
  grad.addColorStop(1, palette.base);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random based on notebookId
  let seed = 42;
  for (let i = 0; i < notebookId.length; i++) {
    seed += notebookId.charCodeAt(i) * (i + 17);
  }
  const rand = seededRand(seed);

  // Subtle woven fiberglass grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
  ctx.lineWidth = 1;
  for (let x = 0; x < size; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  for (let y = 0; y < size; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  // Orthogonal & 45-degree routed copper traces
  for (let i = 0; i < 85; i++) {
    const startX = Math.floor(rand() * (size / 16)) * 16;
    const startY = Math.floor(rand() * (size / 16)) * 16;
    const len1 = (2 + Math.floor(rand() * 14)) * 16;
    const len2 = (1 + Math.floor(rand() * 6)) * 16;
    const horiz = rand() > 0.5;
    const dir = rand() > 0.5 ? 1 : -1;

    ctx.strokeStyle = i % 3 === 0 ? palette.traceBright : palette.trace;
    ctx.lineWidth = i % 5 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    if (horiz) {
      const mx = startX + len1 * dir;
      ctx.lineTo(mx, startY);
      ctx.lineTo(mx + len2 * dir, startY + len2 * (rand() > 0.5 ? 1 : -1));
    } else {
      const my = startY + len1 * dir;
      ctx.lineTo(startX, my);
      ctx.lineTo(startX + len2 * (rand() > 0.5 ? 1 : -1), my + len2 * dir);
    }
    ctx.stroke();
  }

  // Bus trace bundle
  ctx.strokeStyle = palette.traceBright;
  ctx.lineWidth = 2;
  for (let b = 0; b < 8; b++) {
    const y = 390 + b * 8;
    ctx.beginPath();
    ctx.moveTo(140, y);
    ctx.lineTo(480, y);
    ctx.lineTo(540, y + 60);
    ctx.lineTo(860, y + 60);
    ctx.stroke();
  }

  // Tiny gold via dots
  for (let i = 0; i < 140; i++) {
    const vx = 40 + rand() * (size - 80);
    const vy = 40 + rand() * (size - 80);
    ctx.fillStyle = palette.copper;
    ctx.beginPath();
    ctx.arc(vx, vy, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#05080c';
    ctx.beginPath();
    ctx.arc(vx, vy, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Corner & mid GND mounting screw pads
  const screwCoords = [
    [64, 64],
    [size - 64, 64],
    [64, size - 64],
    [size - 64, size - 64],
    [size / 2, 56],
    [size / 2, size - 56],
  ];
  for (const [sx, sy] of screwCoords) {
    ctx.strokeStyle = palette.copper;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(sx, sy, 24, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#06090e';
    ctx.beginPath();
    ctx.arc(sx, sy, 14, 0, Math.PI * 2);
    ctx.fill();

    // Crosshair GND spokes
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(sx + Math.cos(ang) * 16, sy + Math.sin(ang) * 16);
      ctx.lineTo(sx + Math.cos(ang) * 28, sy + Math.sin(ang) * 28);
      ctx.stroke();
    }
  }

  // White silkscreen rectangular outlines for ICs / connectors
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(240, 260, 220, 180);
  ctx.strokeRect(560, 280, 160, 150);
  ctx.strokeRect(180, 620, 320, 120);
  ctx.strokeRect(580, 620, 280, 110);

  // Authentic PCB silkscreen revision text
  ctx.fillStyle = palette.silkscreen;
  ctx.font = 'bold 44px monospace';
  ctx.fillText(palette.label, 210, 155);
  ctx.font = '600 22px monospace';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.fillText(palette.sublabel, 212, 192);

  // Small silkscreen reference markers
  ctx.font = 'bold 16px monospace';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.fillText('PU401', 248, 250);
  ctx.fillText('JDIMM1', 590, 610);
  ctx.fillText('PL302', 568, 270);
  ctx.fillText('CN_BATT', 190, 610);
  ctx.fillText('DC_IN', 56, 220);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;

  pcbCache.set(notebookId, texture);
  return texture;
}

export function getBrushedAluminumTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (brushedMetalCache) return brushedMetalCache;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#c8d0da';
  ctx.fillRect(0, 0, size, size);

  const rand = seededRand(1030);
  for (let y = 0; y < size; y++) {
    const shade = 192 + Math.floor((rand() - 0.5) * 24);
    ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 10})`;
    ctx.fillRect(0, y, size, 1);
  }

  // Extra subtle horizontal anodized streaks
  for (let i = 0; i < 420; i++) {
    const y = rand() * size;
    const x = rand() * size * 0.4;
    const w = 80 + rand() * 320;
    const alpha = 0.03 + rand() * 0.05;
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(30,41,59,${alpha})`;
    ctx.fillRect(x, y, w, 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.needsUpdate = true;

  brushedMetalCache = texture;
  return texture;
}
