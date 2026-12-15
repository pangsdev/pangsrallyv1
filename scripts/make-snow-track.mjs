// Builds public/snow_track.webp: a seamless 1024px packed-snow ground texture for the Snow track.
// Tileable value noise (wraps at the edges) in a few octaves, cool white tones, faint wind ripples
// and sparkle. Run: node scripts/make-snow-track.mjs
import sharp from 'sharp';
import seedrandom from 'seedrandom';

const SIZE = 1024;
const rng = seedrandom('pangs-snow-track');

/** tileable value noise with `cells` cells across */
function layer(cells) {
  const grid = Array.from({ length: cells * cells }, () => rng());
  const at = (x, y) => grid[((y + cells) % cells) * cells + ((x + cells) % cells)];
  const smooth = t => t * t * (3 - 2 * t);
  return (u, v) => {
    const x = u * cells, y = v * cells;
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const fx = smooth(x - x0), fy = smooth(y - y0);
    const a = at(x0, y0), b = at(x0 + 1, y0), c = at(x0, y0 + 1), d = at(x0 + 1, y0 + 1);
    return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
  };
}

const octaves = [[4, 0.38], [8, 0.26], [16, 0.17], [32, 0.11], [64, 0.08]].map(([n, w]) => [layer(n), w]);
const ripple = layer(6);
const px = Buffer.alloc(SIZE * SIZE * 3);
for (let y = 0; y < SIZE; y++) {
  for (let x = 0; x < SIZE; x++) {
    const u = x / SIZE, v = y / SIZE;
    let n = 0;
    for (const [f, w] of octaves) n += f(u, v) * w;
    // wind ripples: soft bands that drift, still seamless (whole periods across the tile)
    const r = Math.sin((u * 9 + v * 3 + ripple(u, v) * 1.6) * Math.PI * 2) * 0.5 + 0.5;
    const grain = (rng() - 0.5) * 0.09; // fine crystals
    const t = n * 0.9 + r * 0.1 + grain;
    // shadowed snow (blue-grey) → lit snow (near white)
    let R = 196 + t * 52, G = 210 + t * 42, B = 228 + t * 26;
    if (rng() < 0.0016) { R = G = B = 255; } // ice sparkle
    const i = (y * SIZE + x) * 3;
    px[i] = Math.min(255, R); px[i + 1] = Math.min(255, G); px[i + 2] = Math.min(255, B);
  }
}

await sharp(px, { raw: { width: SIZE, height: SIZE, channels: 3 } }).webp({ quality: 82 }).toFile('public/snow_track.webp');
console.log('wrote public/snow_track.webp');
