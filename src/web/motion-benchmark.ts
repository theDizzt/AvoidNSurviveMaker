import { scenario } from './motion-scenario';
import { Simulation } from '../core/simulation';
import { beginFrame, drawMap, fitCanvas } from './render';
import { options } from './options';

const canvas = document.querySelector('canvas')!;
const ctx = canvas.getContext('2d')!;
const button = document.querySelector('button')!;
const status = document.querySelector('span')!;
const results = document.querySelector('tbody')!;

const frame = () => new Promise<number>(resolve => requestAnimationFrame(resolve));

async function measure(count: number, signal: AbortSignal) {
  const map = scenario(count);
  const sim = new Simulation(map);
  if (!sim.start(120, 540)) throw Error('시작 위치 오류');
  fitCanvas(canvas, map);
  const info = options.graphics + ' · ' + canvas.width + ' × ' + canvas.height;
  status.textContent = info + ' · ' + count + '개 측정 중';
  const gaps: number[] = [];
  let physics = 0, drawing = 0;
  const start = await frame();
  let previous = start, sample = 0;
  while (true) {
    signal.throwIfAborted();
    const now = await frame();
    signal.throwIfAborted();
    if (sample) {
      gaps.push(now - previous);
      if (now - sample >= 5000) break;
    } else if (now - start >= 1000) sample = now;
    previous = now;
    const before = performance.now();
    sim.advanceTo(now - start);
    if (sim.status !== 'playing') throw Error('시뮬레이션 중단');
    const after = performance.now();
    beginFrame(ctx, map);
    drawMap(ctx, map, sim.objects, sim.time);
    if (sample) {
      physics += after - before;
      drawing += performance.now() - after;
    }
  }
  const n = gaps.length;
  gaps.sort((a, b) => a - b);
  const row = results.insertRow();
  row.insertCell().textContent = String(count);
  for (const value of [1000 * n / gaps.reduce((a, b) => a + b), gaps[Math.ceil(n * .95) - 1], physics / n, drawing / n]) {
    row.insertCell().textContent = value.toFixed(2);
  }
  return info;
}

async function startRun() {
  const run = new AbortController();
  const cancel = () => run.abort(Error('측정 중단 · 다시 시작하세요'));
  document.addEventListener('visibilitychange', cancel, { signal: run.signal });
  window.addEventListener('resize', cancel, { signal: run.signal });
  button.onclick = cancel;
  button.textContent = '중단';
  results.replaceChildren();
  try {
    for (const count of [100, 300, 500, 1000]) {
      status.textContent = (await measure(count, run.signal)) + ' · 완료';
    }
  } catch (error) {
    status.textContent = String(error);
  } finally {
    run.abort();
    button.textContent = '다시 측정';
    button.onclick = startRun;
  }
}
button.onclick = startRun;
