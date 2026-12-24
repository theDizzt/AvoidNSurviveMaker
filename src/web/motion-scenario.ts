import { createEmptyMap, DEFAULT_MOTION } from '../core/validate';

export function scenario(count: number) {
  const map = createEmptyMap();
  map.name = 'Moving walls ' + count;
  delete map.id;
  for (let i = 0; i < count; i++) {
    // A coprime stride spreads even the smallest sample across the same 40 × 25 grid.
    const cell = (i * 317) % 1000;
    const x = 200 + (cell % 40) * 38;
    const y = 16 + Math.floor(cell / 40) * 42;
    map.objects.push({
      role: 'wall', shape: { type: 'rect', x, y, w: 14, h: 22 },
      motion: { ...DEFAULT_MOTION, type: 'linear', repeat: 'pingpong', easing: 'none',
        points: [{ x: x + 20, y }], speed: 35 + i % 41, delay: 0 },
    });
  }
  return map;
}
