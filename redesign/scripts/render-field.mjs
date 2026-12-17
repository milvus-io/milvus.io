// Render the static vector field offline. Motion and queries use the same coordinates in the browser.
import { chromium } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
// Import the same geometry in the offline Chromium renderer without a web server.
const geometry = await readFile(new URL('../src/site/fieldPoints.mjs', import.meta.url), 'base64');

async function render({ file, width, height, density, geometry }) {
  const { stars, orbit } = await import('data:text/javascript;base64,' + geometry);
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
  const normal = () => (random() + random() + random() + random() - 2) * 1.73;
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
  for (let i = 0; i < (compact ? 1000 : 2750); i++) {
    dot(random() * width, random() * height, (.36 + .68 * random()) * scale,
      random() < .3 ? blue : ink, .15 + .34 * random());
  }

  // Two inclined, slightly warped arms. Sample across each arm, then along
  // a handful of its orbits to bring out the geometry of the point field.
  for (const side of [0, 1]) {
    const position = (t, offset) => orbit(t, offset, side, compact, width, height);
    for (let i = 0; i < (compact ? 1300 : 3600); i++) {
      const t = random();
      const [x, y] = position(t, normal() * (.012 + .095 * random() ** 2));
      const weight = random() ** 3;
      dot(x, y, scale * (.39 + 1.13 * weight), random() < .56 ? blue : ink,
        (.19 + .44 * weight) * Math.sin(Math.PI * t));
    }
    for (const offset of [-.135, -.063, -.012, .009, .033, .098, .18]) {
      ctx.strokeStyle = '#399eda30';
      ctx.lineWidth = .7;
      ctx.beginPath();
      for (let j = 0; j <= 160; j++) ctx.lineTo(...position(j / 160, offset));
      ctx.stroke();
      for (let j = 0; j < 115; j++) {
        const t = j / 115;
        dot(...position(t, offset), scale * (.55 + random() * .45), blue, .5 * Math.sin(Math.PI * t));
      }
    }
  }
  for (const { x, y, weight } of stars(compact)) {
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
