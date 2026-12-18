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

export function nearest(points, x, y, width, height, count = 5) {
  // Measure in CSS pixels so the search stays circular on every aspect ratio.
  const matches = [];
  for (const point of points) {
    const px = point.x * width;
    const py = point.y * height;
    const distance = (px - x) ** 2 + (py - y) ** 2;
    if (matches.length === count && distance >= matches[count - 1].distance) continue;
    let i = matches.length;
    while (i > 0 && distance < matches[i - 1].distance) i--;
    matches.splice(i, 0, { x: px, y: py, distance });
    if (matches.length > count) matches.pop();
  }
  return matches;
}

// Greedy walk on a fixed five-neighbor graph. Look up edges only for visited
// nodes. The final top five are ranked exactly, even if the walk hits a local minimum.
export function searchPath(points, x, y, width, height) {
  const step = Math.min(height / 4, 175);
  const entryY = y + (y < height / 2 ? step : -step);
  let [current] = nearest(points, x, entryY, width, height);
  const path = [current];
  const score = p => (p.x - x) ** 2 + (p.y - y) ** 2;
  while (path.length < 6) {
    // The first result is the node itself.
    const neighbors = nearest(points, current.x, current.y, width, height, 6);
    const next = neighbors.reduce((best, p) => score(p) < score(best) ? p : best);
    if (score(next) >= score(current)) break;
    path.push(next);
    current = next;
  }
  return path;
}
