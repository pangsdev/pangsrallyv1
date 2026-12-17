// Builds the race image of every Genesis pangolin: its own trait layers
// stacked without the Background layer, so the racer comes out transparent
// (no chroma key, no green or yellow fringe), shrunk for the track.
//
// The art is unrevealed until the mint: output goes OUTSIDE the repo and is
// never committed. Upload it with the reveal.
//
//   node scripts/make-genesis-race-art.mjs                 all 3,333
//   node scripts/make-genesis-race-art.mjs --ids 586,53    some
//   node scripts/make-genesis-race-art.mjs --verify 586,53 stack WITH the background
//                                                          and compare with build/images
// Options: --layers DIR  --meta DIR  --out DIR  --size 512  --images DIR
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

const arg = (name, def) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : def;
};
const HOME = os.homedir();
const ENGINE = path.join(HOME, 'Desktop/hashlips_art_engine-main');
const LAYERS = arg('layers', path.join(ENGINE, 'layers'));
const IMAGES = arg('images', path.join(ENGINE, 'build/images'));
const META = arg('meta', path.join(HOME, 'pangsrally-genesis/metadata'));
const OUT = arg('out', path.join(HOME, 'pangsrally-genesis/race'));
const SIZE = Number(arg('size', 512));
const SUPPLY = 3333;

// Stacking order from the art engine's config (src/config.js).
const ORDER = ['Background', 'Body', 'Belt', 'Shoes', 'Neck', 'Mouth', 'Eyes', 'Hat', 'Gender', 'Arm'];
// Values renamed in the metadata after the layers were drawn.
const ALIAS = { Hat: { Halo: 'Hale' }, Arm: { Watch: 'qwe' } };

const folders = Object.fromEntries(fs.readdirSync(LAYERS).map(d => [d.toLowerCase(), path.join(LAYERS, d)]));
const fileCache = new Map();
// The engine draws every layer stretched to 2048 (a few are 1254 or 1280 px).
async function layerFile(type, value) {
  const key = `${type}/${value}`;
  if (fileCache.has(key)) return fileCache.get(key);
  const dir = folders[type.toLowerCase()];
  if (!dir) throw new Error(`no layer folder for ${type}`);
  const want = ALIAS[type]?.[value] ?? value;
  const hit = fs.readdirSync(dir).find(f => f.replace(/(#\d+)?\.png$/i, '') === want);
  if (!hit) throw new Error(`no layer file for ${type} = ${value}`);
  const buf = sharp(path.join(dir, hit)).ensureAlpha().resize(2048, 2048, { fit: 'fill' }).png().toBuffer();
  fileCache.set(key, buf);
  return buf;
}

function traitsOf(id) {
  const meta = JSON.parse(fs.readFileSync(path.join(META, `${id}.json`), 'utf8'));
  const t = Object.fromEntries(meta.attributes.map(a => [a.trait_type, a.value]));
  for (const k of ORDER) if (t[k] == null) throw new Error(`#${id} has no ${k}`);
  return t;
}

async function stack(id, withBackground) {
  const t = traitsOf(id);
  const layers = ORDER.filter(k => withBackground || k !== 'Background').map(k => layerFile(k, t[k]));
  const all = await Promise.all(layers);
  const [base, ...rest] = all;
  return sharp(base).ensureAlpha().composite(rest.map(input => ({ input }))).png().toBuffer();
}

async function verify(ids) {
  for (const id of ids) {
    const mine = await sharp(await stack(id, true)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const real = await sharp(path.join(IMAGES, `${id}.png`)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    if (mine.info.width !== real.info.width) { console.log(`#${id} size differs`); continue; }
    let max = 0, sum = 0, off = 0;
    for (let i = 0; i < mine.data.length; i++) {
      const d = Math.abs(mine.data[i] - real.data[i]);
      sum += d; if (d > max) max = d; if (d > 8) off++;
    }
    console.log(`#${id}  mean diff ${(sum / mine.data.length).toFixed(3)}  max ${max}  off-channels ${off}`);
  }
}

async function build(id) {
  const png = await stack(id, false);
  await sharp(png)
    .resize(SIZE, SIZE, { kernel: 'lanczos3' })
    .webp({ quality: 90, alphaQuality: 100, effort: 5 })
    .toFile(path.join(OUT, `${id}.webp`));
}

const list = s => s.split(',').map(Number).filter(Boolean);
if (process.argv.includes('--verify')) {
  await verify(list(arg('verify', '')));
} else {
  const ids = process.argv.includes('--ids') ? list(arg('ids', '')) : Array.from({ length: SUPPLY }, (_, i) => i + 1);
  fs.mkdirSync(OUT, { recursive: true });
  sharp.concurrency(2);
  let next = 0, done = 0, failed = 0;
  const t0 = Date.now();
  const worker = async () => {
    while (next < ids.length) {
      const id = ids[next++];
      try { await build(id); } catch (e) { failed++; console.error(`#${id}: ${e.message}`); }
      if (++done % 100 === 0 || done === ids.length) {
        console.log(`${done}/${ids.length}  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, os.cpus().length - 2) }, worker));
  console.log(`done: ${done - failed} written to ${OUT}, ${failed} failed`);
  if (failed) process.exitCode = 1;
}
