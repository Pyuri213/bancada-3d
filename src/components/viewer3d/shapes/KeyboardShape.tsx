'use client';

import React, { useMemo } from 'react';
import type { ShapeProps } from './types';

export function KeyboardKeyMatrix({
  width,
  depth,
  y,
  hasNumpad,
  opacity,
  transparent,
}: {
  width: number;
  depth: number;
  y: number;
  hasNumpad: boolean;
  opacity: number;
  transparent: boolean;
}) {
  const keyItems = useMemo(() => {
    const items: Array<{ x: number; z: number; w: number; d: number; key: string }> = [];
    const padX = width * 0.03;
    const padZ = depth * 0.06;
    const usableW = width - padX * 2;
    const usableD = depth - padZ * 2;
    const rows = 5;
    const rowGap = usableD / rows;

    const mainW = hasNumpad ? usableW * 0.76 : usableW;
    const mainCols = 14;
    const colGap = mainW / mainCols;
    const mainStartX = -usableW / 2;

    for (let r = 0; r < rows; r++) {
      const z = -usableD / 2 + rowGap * (r + 0.5);
      const kd = rowGap * 0.74;
      if (r === rows - 1) {
        const spaceW = colGap * 5.1;
        const mainCenter = mainStartX + mainW * 0.48;
        items.push({ x: mainCenter, z, w: spaceW, d: kd, key: `r${r}-space` });
        items.push({ x: mainCenter - spaceW * 0.78, z, w: colGap * 1.4, d: kd, key: `r${r}-l1` });
        items.push({ x: mainCenter - spaceW * 1.08, z, w: colGap * 1.15, d: kd, key: `r${r}-l2` });
        items.push({ x: mainCenter + spaceW * 0.78, z, w: colGap * 1.4, d: kd, key: `r${r}-r1` });
        items.push({ x: mainCenter + spaceW * 1.08, z, w: colGap * 1.15, d: kd, key: `r${r}-r2` });
      } else {
        for (let c = 0; c < mainCols; c++) {
          const x = mainStartX + colGap * (c + 0.5);
          items.push({
            x,
            z,
            w: colGap * 0.82,
            d: kd,
            key: `r${r}-c${c}`,
          });
        }
      }
    }

    // Numeric keypad on right for 15.6" models (Asus X550L, Dell 5558)
    if (hasNumpad) {
      const numW = usableW * 0.21;
      const numStartX = mainStartX + mainW + usableW * 0.03;
      const numCols = 4;
      const numColGap = numW / numCols;

      for (let r = 0; r < rows; r++) {
        const z = -usableD / 2 + rowGap * (r + 0.5);
        const kd = rowGap * 0.74;
        for (let c = 0; c < numCols; c++) {
          const x = numStartX + numColGap * (c + 0.5);
          items.push({
            x,
            z,
            w: numColGap * 0.8,
            d: kd,
            key: `num-r${r}-c${c}`,
          });
        }
      }
    }

    return items;
  }, [width, depth, hasNumpad]);

  return (
    <group position={[0, y, 0]}>
      {keyItems.map((k) => (
        <mesh key={k.key} position={[k.x, 0, k.z]}>
          <boxGeometry args={[k.w, 0.09, k.d]} />
          <meshStandardMaterial
            color="#090d16"
            roughness={0.76}
            metalness={0.14}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      ))}
    </group>
  );
}

export function KeyboardShape({
  notebookId,
  size,
  mainMaterial,
  style,
}: ShapeProps) {
  const [w, h, d] = size;
  const hasNumpad =
    notebookId === 'asus-x550l' || notebookId === 'dell-inspiron-5558';

  return (
    <group>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        {mainMaterial}
      </mesh>
      <KeyboardKeyMatrix
        width={w}
        depth={d}
        y={h * 0.54}
        hasNumpad={hasNumpad}
        opacity={style.opacity}
        transparent={style.transparent}
      />
    </group>
  );
}
