'use client';

import * as THREE from 'three';

let batteryLabelCache: THREE.CanvasTexture | null = null;
let ssdLabelCache: THREE.CanvasTexture | null = null;
const screwLabelCache = new Map<number, THREE.CanvasTexture>();

export function getAsusBatteryLabelTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (batteryLabelCache) return batteryLabelCache;

  const w = 1024;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Matte black battery shell label background
  ctx.fillStyle = '#0c0f14';
  ctx.fillRect(0, 0, w, h);

  // Crisp border frame
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  // White accent bar on left
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(36, 36, 220, h - 72);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText('ASUS', 66, 122);
  ctx.font = 'bold 26px monospace';
  ctx.fillText('Li-Ion', 94, 166);

  // Model & electrical ratings
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 48px monospace';
  ctx.fillText('A41-X550A', 290, 96);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 26px monospace';
  ctx.fillText('Rating: +14.8V  ⎓  2600mAh  37Wh', 290, 146);
  ctx.font = '500 20px sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('4INR19/66   Replace only with ASUS approved pack', 290, 186);

  // Warning & recycling marks on right
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(918, 96, 30, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('CE', 904, 104);

  ctx.fillStyle = '#ef4444';
  ctx.fillRect(862, 148, 114, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('CAUTION', 876, 171);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;

  batteryLabelCache = texture;
  return texture;
}

export function getAsusSsdLabelTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (ssdLabelCache) return ssdLabelCache;

  const w = 512;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Brushed grey metallic label
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#cbd5e1');
  grad.addColorStop(1, '#94a3b8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Top blue accent header
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(0, 0, w, 92);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText('SATA III  2.5"', 32, 60);

  // Center specs
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 54px monospace';
  ctx.fillText('6 Gb/s SSD', 32, 176);

  ctx.fillStyle = '#334155';
  ctx.font = '600 24px monospace';
  ctx.fillText('SOLID STATE DRIVE', 32, 218);

  // Decorative barcode / serial lines
  ctx.fillStyle = '#0f172a';
  for (let i = 0; i < 36; i++) {
    const bx = 32 + i * 10;
    const bw = i % 3 === 0 ? 5 : 2;
    ctx.fillRect(bx, 268, bw, 46);
  }
  ctx.font = '500 18px monospace';
  ctx.fillText('SN: 25SATA-X550L-001', 32, 344);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;

  ssdLabelCache = texture;
  return texture;
}

export function getScrewNumberTexture(
  num: 1 | 2 | 3 | 4
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const existing = screwLabelCache.get(num);
  if (existing) return existing;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, size, size);

  // Stamped circular ring
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.42, 0, Math.PI * 2);
  ctx.stroke();

  // Dark Phillips center hint dot
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 74px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(num), size / 2, size / 2 + 4);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  screwLabelCache.set(num, texture);
  return texture;
}
