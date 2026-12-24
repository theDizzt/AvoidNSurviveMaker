import { expect, it } from 'vitest';
import { Simulation } from '../core/simulation';
import { transformAt } from '../core/object';
import { scenario } from './motion-scenario';

it.each([100, 300, 500, 1000])('keeps %i moving walls active for the benchmark', count => {
  const sim = new Simulation(scenario(count));
  expect(sim.objects).toHaveLength(count);
  const pose = { dx: 0, dy: 0, cos: 1, sin: 0 };
  expect(sim.objects.every(o => {
    transformAt(o, 100, pose);
    return o.dynamic && pose.dx > 0;
  })).toBe(true);
  expect(sim.start(120, 540)).toBe(true);
  sim.advanceTo(6000);
  expect(sim.status).toBe('playing');
  expect(sim.time).toBe(6000);
});
