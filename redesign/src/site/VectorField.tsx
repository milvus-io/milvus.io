import Head from 'next/head';
import { useEffect, useRef, useState } from 'react';
import { LocalizedAnchor } from '@/components/localizedLinks';
import { CLOUD_SIGNUP_LINK } from '@/consts';
import small from '../../public/images/field/480.webp';
import medium from '../../public/images/field/800.webp';
import large from '../../public/images/field/1440.webp';
import css from './home.module.css';

const mobilePosters = `${small.src} 480w, ${medium.src} 800w`;

const mobile = { media: '(max-width: 800px)', sizes: '(max-width: 540px) min(74vw, 310px), min(80vw, 420px)', srcSet: mobilePosters };
const desktop = { sizes: '(max-height: 820px) min(44vw, 560px), min(48vw, 670px)', srcSet: `${mobilePosters}, ${large.src} 1440w` };

export default function VectorField({ cloudOffer }: { cloudOffer: string }) {
  const particle = useRef<HTMLSpanElement>(null);
  const query = useRef({ x: 0, y: 0, hovering: false });
  const canvas = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const renderer = useRef<ReturnType<typeof import('./fieldMotion').createField>>(null);

  useEffect(() => {
    const el = canvas.current;
    const managed = el.closest('section')?.querySelector<HTMLAnchorElement>('.' + css.secondary);
    const previewQuery = () => renderer.current?.previewQuery();
    const onFocus = () => {
      if (managed.matches(':focus-visible')) previewQuery();
    };
    const onEnter = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') previewQuery();
    };
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const preference = () => setPlaying(!motion.matches && !connection?.saveData);
    let onscreen = false;
    const update = () => setVisible(onscreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      update();
    });
    function release() {
      renderer.current?.dispose();
      renderer.current = null;
    }
    function lost(event: Event) {
      event.preventDefault();
      release();
      setReady(false);
      setPlaying(false);
    }
    observer.observe(el);
    managed?.addEventListener('pointerenter', onEnter);
    managed?.addEventListener('focus', onFocus);
    preference();
    motion.addEventListener('change', preference);
    document.addEventListener('visibilitychange', update);
    el.addEventListener('webglcontextlost', lost);
    el.addEventListener('webglcontextrestored', preference);
    return () => {
      observer.disconnect();
      managed?.removeEventListener('pointerenter', onEnter);
      managed?.removeEventListener('focus', onFocus);
      motion.removeEventListener('change', preference);
      document.removeEventListener('visibilitychange', update);
      el.removeEventListener('webglcontextlost', lost);
      el.removeEventListener('webglcontextrestored', preference);
      release();
    };
  }, []);

  useEffect(() => {
    if (!visible || !playing) return;
    let cancelled = false;
    import('./fieldMotion').then(({ createField }) => {
      if (cancelled) return;
      renderer.current ??= createField(canvas.current, query.current);
      if (!renderer.current) {
        setPlaying(false);
        return;
      }
      renderer.current.start();
      setReady(true);
    }).catch(() => {
      if (!cancelled) setPlaying(false);
    });
    return () => {
      cancelled = true;
      renderer.current?.stop();
    };
  }, [playing, visible]);

  const active = playing && ready;

  function followPointer(event: React.PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    // Both the CSS particle and WebGL use offsets from the poster center.
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    particle.current.style.transform = `translate(${x * 100}%, ${y * 100}%)`;
    if (!query.current.hovering) particle.current.hidden = false;
    Object.assign(query.current, { x, y, hovering: true });
  }

  function hideParticle() {
    query.current.hovering = false;
    particle.current.hidden = true;
  }

  return <div className={css.field}>
    <Head>
      <link rel="preload" as="image" media={mobile.media} imageSrcSet={mobile.srcSet} imageSizes={mobile.sizes} fetchPriority="high" />
      <link rel="preload" as="image" media="(min-width: 801px)" imageSrcSet={desktop.srcSet} imageSizes={desktop.sizes} fetchPriority="high" />
    </Head>
    <LocalizedAnchor className={css.fieldSurface} href={CLOUD_SIGNUP_LINK} target="_blank" rel="noopener"
      data-utm-campaign="milvus_homepage_vector" data-utm-content="homepage" aria-label={cloudOffer}
      onPointerEnter={followPointer} onPointerMove={followPointer}
      onPointerLeave={hideParticle} onPointerCancel={hideParticle}>
      <picture>
        <source {...mobile} />
        <img data-field-poster="" alt="" width={large.width} height={large.height} fetchPriority="high"
          draggable={false} src={medium.src} {...desktop} />
      </picture>
      <canvas ref={canvas} width={1} height={1} aria-hidden="true" data-active={active} />
      <span ref={particle} className={css.particle} aria-hidden="true" hidden>
        <span className={css.queryDot} />
      </span>
    </LocalizedAnchor>
  </div>;
}
