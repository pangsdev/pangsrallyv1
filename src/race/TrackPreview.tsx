import { useMemo, useRef, useState } from 'react';
import type { Application } from 'pixi.js';
import PixiRaceTrack from './PixiRaceTrack';
import { DEFAULT_RACE_DISTANCE, RaceSimulation } from './simulation';
import { buildTestField } from './testSeason';

const ME = '0x000000000000000000000000000000000000beef';
const SHOTS: [string, number][] = [['1-start', -1.2], ['2-early', 4], ['3-mid', 11], ['4-finish', 20.6], ['5-after', 27]];

/**
 * Dev-only track preview: /track-preview?t=Snow&seed=abc
 * Runs a local race on any theme (locked ones too) with no server and no sign-in,
 * so the course look can be checked. Not part of the production build.
 *
 * ?shots=name renders the race frame by frame, off the animation clock (so a hidden
 * tab still finishes), and posts frames at set race times to a receiver on :5199.
 */
export default function TrackPreview() {
  const params = new URLSearchParams(window.location.search);
  const terrain = params.get('t') || 'Forest';
  const seed = params.get('seed') || 'preview';
  const shots = params.get('shots');
  const sim = useMemo(() => {
    const field = buildTestField(seed, [ME], { [ME]: 'You' }).map(r => ({ ...r, isPlayer: r.wallet === ME }));
    return new RaceSimulation(seed, field, { distance: DEFAULT_RACE_DISTANCE, terrain });
  }, [seed, terrain]);
  const [running, setRunning] = useState(false);
  const started = useRef(false);

  const onReady = () => {
    if (started.current) return;
    started.current = true;
    if (shots) { void capture(sim, shots, () => setRunning(true)); return; }
    window.setTimeout(() => { sim.start(); setRunning(true); }, 1200);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#0b0614' }}>
      <PixiRaceTrack sim={sim} running={running} terrain={terrain} onReady={onReady} />
    </div>
  );
}

async function capture(sim: RaceSimulation, prefix: string, setRunning: () => void) {
  const app = (window as unknown as { __pangsApp?: Application }).__pangsApp;
  if (!app) return;
  app.ticker.stop();
  let now = performance.now();
  const frame = () => { now += 1000 / 60; app.ticker.update(now); };
  // a hidden tab throttles timers, not message events: yield this way between frames
  const channel = new MessageChannel();
  const yieldNow = () => new Promise<void>(r => { channel.port1.onmessage = () => r(); channel.port2.postMessage(0); });
  const post = async (label: string) => {
    const url = await app.renderer.extract.base64({ target: app.stage, frame: app.screen, resolution: 1 });
    await fetch(`http://127.0.0.1:5199/?name=${prefix}-${label}`, { method: 'POST', body: url }).catch(() => {});
  };
  // jog-in, then the start
  let raceClock = -2.2;
  let started = false;
  for (const [label, at] of SHOTS) {
    while (raceClock < at) {
      if (!started && raceClock >= 0) { sim.start(); setRunning(); started = true; for (let i = 0; i < 3; i++) await yieldNow(); }
      frame();
      raceClock += 1 / 60;
      await yieldNow();
    }
    await post(label);
  }
  app.ticker.start();
}
