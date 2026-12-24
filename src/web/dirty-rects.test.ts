import { expect, it } from 'vitest';
import { mergeRects } from './dirty-rects';

const full = { x: 0, y: 0, w: 1920, h: 1080 };
const box = (x: number, y = 0) => ({ x, y, w: 10, h: 10 });

it('rechecks earlier misses when a merged region expands', () => {
  expect(mergeRects([box(0), box(12, 12), box(5, 10)], full))
    .toEqual([{ x: 0, y: 0, w: 22, h: 22 }]);
});

it('ignores empty damage and keeps sparse regions separate', () => {
  expect(mergeRects([{ ...full, w: 0 }, box(0), box(50)], full)).toEqual([box(0), box(50)]);
});

it('switches to full redraw for large or scattered changes', () => {
  expect(mergeRects([{ ...full, w: 1500 }], full)).toEqual([full]);
  for (const count of [9, 90]) {
    expect(mergeRects(Array.from({ length: count }, (_, i) => box(20 * i)), full)).toEqual([full]);
  }
});
