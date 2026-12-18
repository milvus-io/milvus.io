import type { searchPath } from './fieldPoints.mjs';

// All geometry is fixed in field coordinates. Only the highlight advances.
export function animateSearch(trail: SVGSVGElement, marker: SVGSVGElement,
  path: ReturnType<typeof searchPath>, idle: boolean) {
  const hop = idle ? 140 : 65;
  const arrival = (path.length - 1) * hop;
  const fade = idle ? 320 : 150;
  path.forEach(({ x, y }, i) => {
    const step = trail.children[i];
    step.setAttribute('transform', `translate(${x} ${y})`);
    const next = path[i + 1];
    if (next) {
      const edge = step.firstElementChild;
      edge.setAttribute('d', `M0 0L${next.x - x} ${next.y - y}`);
      edge.animate([{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: .4 },
        { strokeDashoffset: 0, opacity: 0 }], { delay: i * hop, duration: hop * 2.5 });
    }
    step.lastElementChild.animate([{ opacity: 0 }, { opacity: 1, offset: .22 }, { opacity: 0 }],
      { delay: Math.max(0, i * hop - hop / 2), duration: hop * 2.6 });
  });

  const radius = marker.querySelector('circle');
  radius.animate([{ opacity: 0, transform: 'scale(1.45)' }, { opacity: 1, transform: 'scale(1)' }],
    { duration: arrival + fade, easing: 'ease-out' });
  marker.querySelectorAll('g').forEach((hit, i) => {
    const timing = { delay: arrival + i * hop * .35, duration: fade, fill: 'backwards' as const };
    hit.animate([{ opacity: 0 }, { opacity: 1 }], timing);
    hit.firstElementChild.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], timing);
  });
}
