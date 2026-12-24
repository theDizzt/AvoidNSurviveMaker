import type { CompiledObject } from './object';

const columns = 16, rows = 9;

// Clamp instead of discarding coordinates outside the map. Edge cells extend to infinity.
function cell(value: number, size: number, count: number): number {
  return Math.max(0, Math.min(count - 1, Math.floor(value / size * count)));
}

/** Conservative candidates in original solid order, including safe zones first. */
export class SolidGrid {
  private readonly cells: number[][] = Array.from({ length: columns * rows }, () => []);

  constructor(private readonly width: number, private readonly height: number,
              solids: readonly CompiledObject[], doors: Int32Array) {
    solids.forEach((o, i) => {
      // Sliding door halves and objects without a proven travel envelope must always participate.
      const box = doors[i] < 0 ? o.travelBounds : undefined;
      const left = box ? cell(box.minX, width, columns) : 0;
      const right = box ? cell(box.maxX, width, columns) : columns - 1;
      const top = box ? cell(box.minY, height, rows) : 0;
      const bottom = box ? cell(box.maxY, height, rows) : rows - 1;
      for (let y = top; y <= bottom; y++) {
        for (let x = left; x <= right; x++) this.cells[y * columns + x].push(i);
      }
    });
  }

  /** Fall back to a full scan for sweeps crossing a cell boundary. */
  candidates(xa: number, ya: number, xb: number, yb: number): readonly number[] | undefined {
    const x = cell(xa, this.width, columns);
    const y = cell(ya, this.height, rows);
    if (x !== cell(xb, this.width, columns) || y !== cell(yb, this.height, rows)) return;
    return this.cells[y * columns + x];
  }
}
