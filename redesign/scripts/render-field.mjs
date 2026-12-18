// Render the static vector field offline. Motion and queries use the same coordinates in the browser.
import { chromium } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
// Import the same geometry in the offline Chromium renderer without a web server.
const geometry = await readFile(new URL('../src/site/fieldPoints.mjs', import.meta.url), 'base64');

async function render({ file, width, height, density, geometry }) {
  const { stars, nearest } = await import('data:text/javascript;base64,' + geometry);
  const canvas = document.createElement('canvas');
  const compact = file === 'compact';
  const tablet = file === 'tablet';
  canvas.width = width * density;
  canvas.height = height * density;
  const ctx = canvas.getContext('2d');
  ctx.scale(density, density);
  const tau = 2 * Math.PI;
  let seed = 408;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const clamp = v => Math.max(0, Math.min(1, v));
  function glow(x, y, rx, ry, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, color.slice(0, 7) + '00');
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  function dot(x, y, radius, color, opacity) {
    ctx.fillStyle = color;
    ctx.globalAlpha = opacity;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, tau);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, width, height);
  glow(.09 * width, height * .53, width * .39, height * .75, '#c6eeff83');
  glow(.93 * width, height * .35, width * .36, height * .75, '#d5e5ff76');
  glow(.88 * width, height * .62, width * .31, height * .45, '#c8f5ff77');

  const blue = '#008ed9';
  const ink = '#204e73';
  const scale = compact ? .72 : tablet ? .84 : 1;
  // Distant, unclustered stars.
  for (let i = 0; i < (compact ? 740 : 2000); i++) {
    dot(random() * width, random() * height, (.36 + .68 * random()) * scale,
      random() < .3 ? blue : ink, .15 + .34 * random());
  }

  // A lightly jittered sample of a folded surface. Mirror the projection,
  // not the samples, so the two sides balance without repeating the dots.
  const rows = compact ? 96 : 138;
  const columns = compact ? 21 : 34;
  for (const side of [0, 1]) {
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const t = (row + random() * .45) / rows;
        const s = 2 * (col + random() * .38) / columns - 1;
        const phase = tau * (t - .047);
        const depth = Math.sin(phase + 2.5 * s);
        const u = .085 + .32 * (1 - t) ** 3.4 + .16 * t ** 6
          + .084 * s + .017 * depth + .014 * Math.sin(5 * s + phase);
        const scatter = .0007 + .046 * random() ** 5;
        const noise = () => (random() + random() + random() - 1.5) * scatter;
        const v = .06 + .95 * t + .05 * s * Math.cos(phase) + .048 * side + noise();
        const x = (compact ? u * 1.03 - .033 : u) + noise();
        const weight = random() ** 3;
        const fade = Math.sin(Math.PI * t) * (1 - s ** 4);
        dot((side ? 1 - x : x) * width, (side ? 1 - v : v) * height,
          scale * (.56 + .83 * weight + .07 * depth), random() < .72 ? blue : ink,
          (.32 + .4 * weight) * fade);
      }
    }
  }

  // Only draw short edges around a few neighborhoods of the searchable
  // points. The same distance calculation drives the interactive overlay.
  const points = stars(compact);
  const limit = compact ? 54 : tablet ? 58 : 72;
  for (const side of [0, 1]) {
    const centers = compact ? [[.055, .32], [.045, .74]]
      : [[.16, .24], [.064, .54], [.145, .77]];
    for (const [u, v] of centers) {
      const x = (side ? 1 - u : u) * width;
      const y = (side ? 1 - v : v) * height;
      const group = nearest(points, x, y, width, height);
      for (const [i, a] of group.entries()) {
        for (const b of group.slice(i + 1)) {
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          // Skip diagonals that bypass an intermediate point.
          if (distance > limit || group.some(p =>
            (p.x - a.x) * (p.x - b.x) + (p.y - a.y) * (p.y - b.y) < 0)) continue;
          ctx.strokeStyle = '#008ed9';
          ctx.lineWidth = .85;
          ctx.globalAlpha = .39 - .2 * distance / limit;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }
  }
  for (const { x, y, weight } of points) {
    const px = x * width, py = y * height;
    const bright = weight > .9;
    if (bright) glow(px, py, 11, 12, '#3ebaff46');
    dot(px, py, (.72 + weight ** 3 * 1.6) * scale,
      bright || weight < .48 ? blue : ink, .34 + weight * .47);
    if (weight > .976) {
      ctx.strokeStyle = '#008ed969';
      ctx.lineWidth = .8;
      ctx.beginPath();
      ctx.arc(px, py, 5.5 * scale, 0, tau);
      ctx.stroke();
    }
  }
  // Leave the center clear for the copy. Fade out before the logo row.
  ctx.fillStyle = 'white';
  for (let x = 0; x < width; x++) {
    const d = Math.abs((x / width - .5) * 2);
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    for (let i = 0; i <= 50; i++) {
      const y = i / 50;
      const r = Math.hypot(d / (compact ? 1.15 : tablet ? .93 : .71), (y - .49) / .7);
      const edge = clamp((r - .51) / .54);
      const visible = (.016 + .984 * edge * edge * (3 - 2 * edge)) *
        clamp((1 - y) / .21) * (.45 + .55 * clamp(y / .16));
      gradient.addColorStop(y, 'rgba(255,255,255,' + (1 - visible) + ')');
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(x, 0, 1, height);
  }
  return canvas.toDataURL('image/webp', .84).split(',')[1];
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage();
  for (const [file, width, height, density] of [
    ['compact', 480, 540, 2], ['tablet', 816, 560, 2],
    ['wide', 1440, 640, 1], ['retina', 1440, 640, 2],
  ]) {
    const data = await page.evaluate(render, { file, width, height, density, geometry });
    await writeFile(new URL('../public/images/field/' + file + '.webp', import.meta.url), Buffer.from(data, 'base64'));
  }
} finally {
  await browser.close();
}
