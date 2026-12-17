// The backdrop and the nearest-neighbor overlay share a normalized coordinate system.
export function stars(compact) {
  const cols = compact ? 13 : 32;
  const rows = 14;
  let seed = 1703;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  return Array.from({ length: cols * rows }, (_, i) => ({
    x: (i % cols + .08 + .84 * random()) / cols,
    y: (Math.floor(i / cols) + .08 + .84 * random()) / rows,
    weight: random(),
  }));
}

export function nearest(points, x, y, width, height) {
  // Measure in CSS pixels so the search stays circular on every aspect ratio.
  const matches = [];
  for (const point of points) {
    const px = point.x * width;
    const py = point.y * height;
    const distance = (px - x) ** 2 + (py - y) ** 2;
    if (matches.length === 5 && distance >= matches[4].distance) continue;
    let i = matches.length;
    while (i > 0 && distance < matches[i - 1].distance) i--;
    matches.splice(i, 0, { x: px, y: py, distance });
    if (matches.length > 5) matches.pop();
  }
  return matches;
}

// Shared by the offline star field and the browser’s orbiting lights.
export function orbit(t, offset, side, compact, width, height) {
  const a = t * 2.35 - 1.15;
  const u = .425 - (.308 + offset) * Math.cos(a) - .11 * a;
  const v = .55 + .39 * Math.sin(a) + .08 * a - offset * Math.sin(a) * 1.3 + .048 * side;
  const x = (compact ? u * 1.52 - .18 : u) * width;
  const y = v * height;
  return side ? [width - x, height - y] : [x, y];
}
