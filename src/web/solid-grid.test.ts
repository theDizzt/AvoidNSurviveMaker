import { expect, it, vi } from 'vitest';
import { Simulation } from '../core/simulation';
import { SolidGrid } from '../core/solid-grid';
import { scenario } from './motion-scenario';

it('matches full scans for stationary, short and cross-cell sweeps', () => {
  const map = scenario(1000);
  function run(target: number) {
    const sim = new Simulation(map);
    expect(sim.start(120, 540)).toBe(true);
    sim.advanceTo(50);
    sim.feed(70, 180, 540);
    sim.feed(71, target, 530);
    sim.advanceTo(300);
    return [sim.status, sim.endTime, sim.endReason, sim.x, sim.y];
  }
  const targets = [170, 219, 1500];
  const indexed = targets.map(run);
  expect(indexed[0][0]).toBe('playing');
  expect(indexed[2][0]).toBe('dead');
  const scan = vi.spyOn(SolidGrid.prototype, 'candidates').mockReturnValue(undefined);
  try {
    expect(targets.map(run)).toEqual(indexed);
    expect(scan).toHaveBeenCalled();
  } finally {
    scan.mockRestore();
  }
});

it('includes touching bounds, sliding doors and unbounded solids in source order', () => {
  const { objects } = new Simulation(scenario(4));
  const box = { minX: 100, maxX: 120, minY: 0, maxY: 120 };
  const solids = objects.map((o, i) => ({ ...o, travelBounds: i === 2 ? undefined : box }));
  const grid = new SolidGrid(1920, 1080, solids, Int32Array.from([-1, 0, -1, -1]));
  expect(grid.candidates(120, 120, 121, 121)).toEqual([0, 1, 2, 3]);
  expect(grid.candidates(300, 300, 310, 310)).toEqual([1, 2]);
  expect(grid.candidates(119, 120, 120, 120)).toBeUndefined();
});
