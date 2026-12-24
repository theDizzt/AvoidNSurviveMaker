export interface PixelRect { x: number; y: number; w: number; h: number }

/** Keep the accumulated regions disjoint. Only a growing region needs another overlap check. */
export function mergeRects(list: PixelRect[], full: PixelRect): PixelRect[] {
  const rects: PixelRect[] = [];
  for (let region of list) {
    if (region.w <= 0 || region.h <= 0) continue;
    for (let i = rects.length - 1; i >= 0; i--) {
      const other = rects[i];
      if (region.x > other.x + other.w || other.x > region.x + region.w ||
          region.y > other.y + other.h || other.y > region.y + region.h) continue;
      const x = Math.min(region.x, other.x);
      const y = Math.min(region.y, other.y);
      region = {
        x, y,
        w: Math.max(region.x + region.w, other.x + other.w) - x,
        h: Math.max(region.y + region.h, other.y + other.h) - y,
      };
      rects.splice(i, 1);
      i = rects.length; // Expansion can reach regions already checked.
    }
    rects.push(region);
    // Bound CPU work on scattered movers, allowing some room for later regions to bridge gaps.
    if (rects.length > 64) return [full];
  }
  const area = rects.reduce((n, r) => n + r.w * r.h, 0);
  return rects.length > 8 || area > full.w * full.h * 0.6 ? [full] : rects;
}
