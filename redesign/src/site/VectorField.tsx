import { useEffect, useRef } from 'react';
import { LocalizedAnchor } from '@/components/localizedLinks';
import { CLOUD_SIGNUP_LINK } from '@/consts';
import compact from '../../public/images/field/compact.webp';
import tablet from '../../public/images/field/tablet.webp';
import wide from '../../public/images/field/wide.webp';
import retina from '../../public/images/field/retina.webp';
import { nearest, stars } from './fieldPoints.mjs';
import { lightField } from './fieldLight';
import css from './home.module.css';

const narrow = '(max-width: 540px)';

export default function VectorField({ cloudOffer }: { cloudOffer: string }) {
  const ambient = useRef<HTMLSpanElement>(null);
  const overlay = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = overlay.current;
    const field = svg.parentElement;
    const lights = ambient.current;
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    let visible = false;
    const dots = svg.querySelectorAll('g');
    const radius = svg.querySelector('circle');
    const small = matchMedia(narrow);
    let points = stars(small.matches);
    let frame = 0;
    let pointerX = 0, pointerY = 0;

    function update() {
      frame = 0;
      const rect = field.getBoundingClientRect();
      const x = pointerX - rect.left;
      const y = pointerY - rect.top;
      const results = nearest(points, x, y, rect.width, rect.height);
      // Keep all distances in CSS pixels. No rerenders or canvas work on pointer move.
      svg.style.transform = `translate(${x}px, ${y}px)`;
      radius.setAttribute('r', String(Math.sqrt(results[4].distance) + 6));
      dots.forEach((dot, i) => {
        const dx = results[i].x - x;
        const dy = results[i].y - y;
        dot.setAttribute('transform', `translate(${dx} ${dy})`);
        dot.firstElementChild.setAttribute('d', `M0 0L${-dx} ${-dy}`);
      });
      svg.dataset.active = 'true';
    }

    function move(event: PointerEvent) {
      if (event.pointerType === 'touch') return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!frame) frame = requestAnimationFrame(update);
    }
    function hide() {
      cancelAnimationFrame(frame);
      frame = 0;
      svg.dataset.active = 'false';
    }
    function clearLights() {
      lights.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
      lights.replaceChildren();
    }
    function refreshLights() {
      clearLights();
      if (visible && motion.matches && !document.hidden) lightField(lights, small.matches, points);
    }
    function resize() {
      hide();
      points = stars(small.matches);
      refreshLights();
    }

    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refreshLights();
    });
    viewport.observe(field);
    motion.addEventListener('change', refreshLights);
    document.addEventListener('visibilitychange', refreshLights);
    const observer = new ResizeObserver(resize);
    observer.observe(field);
    small.addEventListener('change', resize);
    field.addEventListener('pointerenter', move);
    field.addEventListener('pointermove', move);
    field.addEventListener('pointerleave', hide);
    field.addEventListener('pointercancel', hide);
    window.addEventListener('blur', hide);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      viewport.disconnect();
      motion.removeEventListener('change', refreshLights);
      document.removeEventListener('visibilitychange', refreshLights);
      clearLights();
      small.removeEventListener('change', resize);
      field.removeEventListener('pointerenter', move);
      field.removeEventListener('pointermove', move);
      field.removeEventListener('pointerleave', hide);
      field.removeEventListener('pointercancel', hide);
      window.removeEventListener('blur', hide);
    };
  }, []);

  return <LocalizedAnchor className={css.field} href={CLOUD_SIGNUP_LINK} target="_blank" rel="noopener"
    data-utm-campaign="milvus_homepage_vector" data-utm-content="homepage" aria-label={cloudOffer}>
    <picture>
      <source media={narrow} srcSet={compact.src} />
      <source media="(max-width: 1024px)" srcSet={tablet.src} />
      <img data-field-poster="" fetchPriority="high" alt="" width={wide.width} height={wide.height} draggable={false}
        src={wide.src} srcSet={`${wide.src} 1440w, ${retina.src} 2880w`} sizes="100vw" />
    </picture>
    <svg ref={overlay} className={css.query} aria-hidden="true" data-active="false" width="1" height="1">
      <circle className={css.radius} />
      {[0, 1, 2, 3, 4].map(i => <g key={i}>
        <path />
        {i === 0 && <circle className={css.halo} r="7" />}
        <circle r={i === 0 ? 4 : 3.3} />
      </g>)}
      <circle className={css.halo} r="11" />
      <circle className={css.core} r="5" />
      <circle r="1.6" fill="white" stroke="none" />
    </svg>
    <span ref={ambient} className={css.ambient} aria-hidden="true" />
  </LocalizedAnchor>;
}
