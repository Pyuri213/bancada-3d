import * as THREE from 'three';

const STAGGERED_RANGES: Record<number, [number, number]> = {
  0: [0.0, 0.3],
  1: [0.15, 0.55],
  2: [0.3, 0.75],
  3: [0.45, 0.9],
  4: [0.55, 1.0],
};

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Apple Keynote staggered exploded view Y calculation.
 * Final offset at explodeFactor = 1 matches exact PRD formula: baseY + layer * 4.5
 */
export function computeStaggeredExplodedYLocal(
  baseY: number,
  layer: number,
  explodeFactor: number
): number {
  const [start, end] = STAGGERED_RANGES[layer] ?? [0, 1];
  const eased = smoothstep(start, end, explodeFactor);
  return baseY + layer * eased * 4.5;
}

/**
 * Rounded beveled box geometry centered at origin (w along X, h along Y, d along Z).
 */
export function createRoundedBoxGeometry(
  w: number,
  h: number,
  d: number,
  cornerRadius = 0.6,
  bevelSize = 0.08
): THREE.ExtrudeGeometry {
  const r = Math.min(cornerRadius, w * 0.22, d * 0.22);
  const b = Math.min(bevelSize, h * 0.28, r * 0.5);
  const hw = Math.max(0.05, w / 2 - b);
  const hd = Math.max(0.05, d / 2 - b);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const depth = Math.max(0.02, h - b * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: b > 0.005,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
    curveSegments: 8,
  });

  // Rotate from XY-extrude(+Z) to XZ-extrude(+Y) and center
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

/**
 * Asymmetric notched PCB outline tailored per notebook model, centered at origin.
 */
export function createNotchedPcbGeometry(
  notebookId: string,
  w: number,
  h: number,
  d: number
): THREE.ExtrudeGeometry {
  const hw = w / 2;
  const hd = d / 2;
  const shape = new THREE.Shape();

  if (notebookId === 'asus-x550l') {
    // Pronounced L-shape cutout clearing battery bay (-Z), cooler corner (-X/-Z), SATA bay (-X/+Z), and ODD bay (+X)
    shape.moveTo(-hw * 0.94, -hd * 0.92);
    shape.lineTo(hw, -hd * 0.92);
    shape.lineTo(hw, -hd * 0.28);
    shape.lineTo(hw * 0.56, -hd * 0.28);
    shape.lineTo(hw * 0.56, hd * 0.12);
    shape.lineTo(hw * 0.28, hd * 0.12);
    shape.lineTo(hw * 0.28, hd);
    shape.lineTo(-hw * 0.38, hd);
    shape.lineTo(-hw * 0.38, hd * 0.56);
    shape.lineTo(-hw, hd * 0.56);
    shape.lineTo(-hw, -hd * 0.42);
    shape.lineTo(-hw * 0.94, -hd * 0.42);
    shape.closePath();
  } else if (notebookId === 'dell-inspiron-5558') {
    // Rear-left slight step for DC/hinge + front-right notch
    shape.moveTo(-hw, -hd * 0.72);
    shape.lineTo(-hw * 0.78, -hd);
    shape.lineTo(hw, -hd);
    shape.lineTo(hw, hd * 0.35);
    shape.lineTo(hw * 0.56, hd * 0.35);
    shape.lineTo(hw * 0.56, hd);
    shape.lineTo(-hw, hd);
    shape.closePath();
  } else if (notebookId === 'hp-elitebook-x360-1030-g3') {
    // Ultra-compact contoured PCB with dual rear fan cutouts
    shape.moveTo(-hw, -hd * 0.65);
    shape.lineTo(-hw * 0.72, -hd * 0.65);
    shape.lineTo(-hw * 0.72, -hd);
    shape.lineTo(hw * 0.72, -hd);
    shape.lineTo(hw * 0.72, -hd * 0.65);
    shape.lineTo(hw, -hd * 0.65);
    shape.lineTo(hw, hd);
    shape.lineTo(-hw, hd);
    shape.closePath();
  } else {
    // Lenovo G450 classic robust notched shape
    shape.moveTo(-hw, -hd);
    shape.lineTo(hw, -hd);
    shape.lineTo(hw, hd * 0.6);
    shape.lineTo(hw * 0.72, hd);
    shape.lineTo(-hw, hd);
    shape.closePath();
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.05, h),
    bevelEnabled: false,
    curveSegments: 4,
  });

  geo.rotateX(-Math.PI / 2);
  geo.center();

  // Compute planar top-down UVs in [0, 1] so CanvasTexture maps cleanly
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const pz = pos.getZ(i);
    uvs[i * 2] = (px + hw) / Math.max(0.01, w);
    uvs[i * 2 + 1] = 1 - (pz + hd) / Math.max(0.01, d);
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geo;
}

/**
 * Spiral snail-shell blower housing ExtrudeGeometry centered around origin.
 */
export function createSpiralBlowerGeometry(
  radius: number,
  height: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * Math.PI * 1.65;
    const r = radius * (0.9 + t * 0.24);
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  // Exhaust snout
  shape.lineTo(-radius * 1.15, radius * 0.52);
  shape.lineTo(-radius * 1.15, -radius * 0.12);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.15, height),
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 1,
    curveSegments: 8,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}
