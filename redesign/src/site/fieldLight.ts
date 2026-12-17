import { orbit, stars } from './fieldPoints.mjs';

// Animate only small, isolated lights. The image and its indexed stars stay fixed.
export function lightField(layer: HTMLElement, compact: boolean, points: ReturnType<typeof stars>) {
  const { clientWidth: width, clientHeight: height } = layer;
  if (!width || !height) return;
  // Keep the brightest part of each orbit in the clear space beside the headline.
  const margin = width <= 740 ? .05 : Math.max(.1, (width - 780) / (2 * width));
  const tablet = !compact && margin < .17;
  function light(size: number) {
    const node = document.createElement('i');
    node.style.width = node.style.height = size + 'px';
    layer.appendChild(node);
    return node;
  }

  // Negative delays start the two arms at different points in their cycles.
  // Sample the paths once on resize. The browser interpolates between samples.
  const lanes = compact ? [-.045] : tablet ? [.033, .075] : [-.012, .033];
  for (const side of [0, 1]) {
    lanes.forEach((offset, lane) => {
      const start = compact ? .45 : tablet ? .34 : .24;
      const end = compact ? .76 : .81;
      const duration = (compact ? 6200 : 9400) + lane * 2300 + side * 1100;
      const path = Array.from({ length: 33 }, (_, i) => {
        const fraction = i / 32;
        const [x, y] = orbit(start + (end - start) * fraction, offset, side, compact, width, height);
        const edge = Math.min(x, width - x) / width;
        return {
          transform: `translate(${x}px, ${y}px)`,
          opacity: Math.min(1, fraction * 5, (1 - fraction) * 5,
            Math.max(0, (margin - edge) / .035)),
        };
      });
      const phase = .18 + .46 * lane + .28 * side;
      const sizes = compact ? [2.5, 1.5] : [3.6, 2.4, 1.6];
      sizes.forEach((size, i) => {
        const node = light(size);
        node.animate(path, { duration, iterations: Infinity, delay: -duration * phase + i * 140 });
      });
    });
  }

  const count = compact ? 3 : 8;
  points.filter(({ x, y }) => y > .1 && y < .88 && Math.min(x, 1 - x) < Math.min(margin, .18))
    .sort((a, b) => b.weight - a.weight).slice(0, count).forEach(({ x, y }, i) => {
      const node = light(compact ? 2.5 : 4);
      node.style.left = x * 100 + '%';
      node.style.top = y * 100 + '%';
      node.animate([
        { opacity: 0, transform: 'scale(.7)' },
        { opacity: .85, transform: 'scale(1.2)', offset: .35 },
        { opacity: 0, transform: 'scale(.7)', offset: .7 },
      ], { duration: 4300 + i * 317, delay: -i * 1527, iterations: Infinity, easing: 'ease-in-out' });
    });
}
