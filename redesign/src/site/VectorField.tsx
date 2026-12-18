import { useEffect, useRef } from 'react';
import { LocalizedAnchor } from '@/components/localizedLinks';
import { CLOUD_SIGNUP_LINK } from '@/consts';
import compact from '../../public/images/field/compact.webp';
import tablet from '../../public/images/field/tablet.webp';
import wide from '../../public/images/field/wide.webp';
import retina from '../../public/images/field/retina.webp';
import { nearest, searchPath, stars } from './fieldPoints.mjs';
import { animateSearch } from './fieldSearch';
import css from './home.module.css';

const narrow = '(max-width: 540px)';

export default function VectorField({ cloudOffer }: { cloudOffer: string }) {
  const layer = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const surface = layer.current;
    const field = surface.parentElement;
    const marker = surface.querySelector<SVGSVGElement>('svg[data-active]');
    const trail = surface.querySelector('svg');
    const hits = marker.querySelectorAll('g');
    const radius = marker.querySelector('circle');
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    const small = matchMedia(narrow);
    const canDemo = matchMedia('(min-width: 741px) and (hover: hover) and (pointer: fine)');
    let points = stars(small.matches);
    let visible = false;
    let side = 0;
    let timer = 0, frame = 0;
    let pointerX = 0, pointerY = 0;
    let width = 0, height = 0;

    function cancel() {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      frame = 0;
      surface.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
      surface.removeAttribute('data-idle');
      marker.dataset.active = 'false';
    }

    function search(x: number, y: number, idle: boolean) {
      marker.style.transform = `translate(${x}px, ${y}px)`;
      const results = nearest(points, x, y, width, height);
      radius.setAttribute('r', String(Math.sqrt(results[4].distance) + 6));
      hits.forEach((dot, i) => {
        const dx = results[i].x - x;
        const dy = results[i].y - y;
        dot.setAttribute('transform', `translate(${dx} ${dy})`);
        dot.firstElementChild.setAttribute('d', `M${-dx} ${-dy}L0 0`);
      });
      marker.dataset.active = 'true';
      if (motion.matches) animateSearch(trail, marker, searchPath(points, x, y, width, height), idle);
    }

    function demo() {
      if (!width || !height) return;
      const inset = width * (width <= 1199 ? .06 : .11);
      surface.dataset.idle = 'true';
      search(side ? width - inset : inset, height * (side ? .39 : .61), true);
      side = 1 - side;
    }

    function reset() {
      cancel();
      if (visible && canDemo.matches && motion.matches && !document.hidden) timer = window.setTimeout(demo, 2600);
    }

    function finishDemo(event: AnimationEvent) {
      if (event.target === surface && surface.dataset.idle) reset();
    }

    function update() {
      frame = 0;
      if (!width || !height) return;
      // While aiming, only translate the cursor. Never drag a previous query's
      // edges through the fixed point cloud or recompute its geometry per frame.
      if (motion.matches && marker.dataset.active === 'true') cancel();
      window.clearTimeout(timer);
      if (!motion.matches) {
        search(pointerX, pointerY, false);
        return;
      }
      marker.style.transform = `translate(${pointerX}px, ${pointerY}px)`;
      if (marker.dataset.active !== 'aim') marker.dataset.active = 'aim';
      timer = window.setTimeout(() => search(pointerX, pointerY, false), 45);
    }

    function move(event: PointerEvent) {
      if (event.pointerType === 'touch') return;
      // The poster and overlays ignore pointer events, so offsets are field-local.
      if (marker.dataset.active !== 'false' && !surface.dataset.idle &&
          pointerX === event.offsetX && pointerY === event.offsetY) return;
      pointerX = event.offsetX;
      pointerY = event.offsetY;
      if (!frame) frame = requestAnimationFrame(update);
    }

    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      reset();
    });
    viewport.observe(field);
    const observer = new ResizeObserver(([entry]) => {
      ({ width, height } = entry.contentRect);
      reset();
    });
    observer.observe(field);
    function changePoster() {
      points = stars(small.matches);
      reset();
    }
    small.addEventListener('change', changePoster);
    canDemo.addEventListener('change', reset);
    surface.addEventListener('animationend', finishDemo);
    motion.addEventListener('change', reset);
    document.addEventListener('visibilitychange', reset);
    field.addEventListener('pointerenter', move);
    field.addEventListener('pointermove', move);
    field.addEventListener('pointerleave', reset);
    field.addEventListener('pointercancel', reset);
    window.addEventListener('blur', reset);
    return () => {
      viewport.disconnect();
      observer.disconnect();
      small.removeEventListener('change', changePoster);
      canDemo.removeEventListener('change', reset);
      surface.removeEventListener('animationend', finishDemo);
      motion.removeEventListener('change', reset);
      document.removeEventListener('visibilitychange', reset);
      field.removeEventListener('pointerenter', move);
      field.removeEventListener('pointermove', move);
      field.removeEventListener('pointerleave', reset);
      field.removeEventListener('pointercancel', reset);
      window.removeEventListener('blur', reset);
      cancel();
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
    <span ref={layer} className={css.overlay} aria-hidden="true">
      <svg className={css.trail} width="100%" height="100%">
        {[0, 1, 2, 3, 4, 5].map(i => <g key={i}>
          <path pathLength="1" />
          <circle r="3.5" />
        </g>)}
      </svg>
      <svg className={css.query} aria-hidden="true" data-active="false" width="1" height="1">
        <circle className={css.radius} />
        {[0, 1, 2, 3, 4].map(i => <g key={i}>
          <path pathLength="1" />
          {i === 0 && <circle className={css.halo} r="7" />}
          <circle r={i === 0 ? 4 : 3.3} />
        </g>)}
        <circle className={css.halo} r="11" />
        <circle className={css.core} r="5" />
        <circle r="1.6" fill="white" stroke="none" />
      </svg>
    </span>
  </LocalizedAnchor>;
}
