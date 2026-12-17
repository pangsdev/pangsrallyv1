import { useMemo, useRef, useState } from 'react';
import type { Application } from 'pixi.js';
import PixiRaceTrack from './PixiRaceTrack';
import { DEFAULT_RACE_DISTANCE, RaceSimulation, SIM_RULES } from './simulation';
import { buildTestField } from './testSeason';
import type { BodyColor } from './sprites';
import { considerCall, createCommentaryState } from './commentary';

const ME = '0x000000000000000000000000000000000000beef';
const SHOTS: [string, number][] = [['1-start', -1.2], ['1b-run', 1.4], ['1c-curl', 2.9], ['2-early', 4], ['3-mid', 11], ['4-finish', 20.6], ['5-after', 27]];
/** &genesis=1: Genesis samples from public/__genesis-test (local only, never committed: the art is unrevealed). */
const GENESIS: [number, BodyColor][] = [[586, 'Blue'], [53, 'Albino'], [231, 'Brown'], [551, 'Blue'], [486, 'Rainbow'], [416, 'Red'], [1211, 'Red'], [1541, 'Gold'], [1543, 'Silver'], [2487, 'Black']];

/**
 * Dev-only track preview: /track-preview?t=Snow&seed=abc
 * Runs a local race on any theme (locked ones too) with no server and no sign-in,
 * so the course look can be checked. Not part of the production build.
 *
 * ?shots=name renders the race frame by frame, off the animation clock (so a hidden
 * tab still finishes), and posts frames at set race times to a receiver on :5199.
 * &promo=1: no player and no name tags; with shots, the caller's lines and their
 * race times are posted too (calls.json), for mixing the voice into a video.
 */
export default function TrackPreview() {
  const params = new URLSearchParams(window.location.search);
  const terrain = params.get('t') || 'Forest';
  const seed = params.get('seed') || 'preview';
  const shots = params.get('shots');
  const promo = !!params.get('promo');
  const sim = useMemo(() => {
    let field = buildTestField(seed, [ME], { [ME]: 'You' }).map(r => ({ ...r, isPlayer: !promo && r.wallet === ME }));
    if (params.get('genesis')) field = field.map((r, i) => ({ ...r, tokenId: GENESIS[i][0], body: GENESIS[i][1], avatarUrl: `/__genesis-test/${GENESIS[i][0]}.${params.get('genesis') === 'race' ? 'webp' : 'png'}`, name: `#${GENESIS[i][0]}` }));
    return new RaceSimulation(seed, field, { distance: DEFAULT_RACE_DISTANCE, terrain, rules: Number(params.get('rules') ?? SIM_RULES) });
  }, [seed, terrain]);
  const [running, setRunning] = useState(false);
  const started = useRef(false);

  const onReady = () => {
    if (started.current) return;
    started.current = true;
    if (shots) { void capture(sim, shots, () => setRunning(true), promo ? terrain : null); return; }
    window.setTimeout(() => { sim.start(); setRunning(true); }, 1200);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#0b0614' }}>
      <PixiRaceTrack sim={sim} running={running} terrain={terrain} onReady={onReady} hideTags={promo} />
    </div>
  );
}

async function capture(sim: RaceSimulation, prefix: string, setRunning: () => void, callsFor: string | null) {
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
  const custom = new URLSearchParams(window.location.search).get('at');
  // &clip=from,to,fps: every frame of that stretch, for a GIF or video (f0000, f0001, …)
  const clip = new URLSearchParams(window.location.search).get('clip')?.split(',').map(Number);
  const shots: [string, number][] = clip
    ? Array.from({ length: Math.floor((clip[1] - clip[0]) * clip[2]) + 1 }, (_, i) => [`f${String(i).padStart(4, '0')}`, clip[0] + i / clip[2]])
    : custom ? custom.split(',').map(t => [`t${t}`, Number(t)]) : SHOTS;
  // the caller, run on the race clock as RaceRoom runs it
  const talk = createCommentaryState();
  const calls: { at: number; text: string; priority: number; fallback?: string }[] = [];
  const listen = () => {
    if (!callsFor) return;
    const uiPhase = !started ? 'countdown' : sim.finished ? 'finished' : 'running';
    const c = considerCall(talk, { sim, uiPhase, countdown: 3, seed: '', terrain: callsFor });
    if (c) calls.push({ at: raceClock, text: c.text, priority: c.priority, fallback: c.fallback });
  };
  for (const [label, at] of shots) {
    while (raceClock < at) {
      if (!started && raceClock >= 0) { sim.start(); setRunning(); started = true; for (let i = 0; i < 3; i++) await yieldNow(); }
      frame();
      raceClock += 1 / 60;
      listen();
      await yieldNow();
    }
    await post(label);
  }
  if (callsFor) await fetch(`http://127.0.0.1:5199/?name=${prefix}-calls.json`, { method: 'POST', body: JSON.stringify(calls) }).catch(() => {});
  app.ticker.start();
}
