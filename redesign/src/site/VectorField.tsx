import Head from 'next/head';
import { useEffect, useRef, useState } from 'react';
import small from '../../public/images/field/480.webp';
import medium from '../../public/images/field/800.webp';
import large from '../../public/images/field/1440.webp';
import css from './home.module.css';

const mobilePosters = `${small.src} 480w, ${medium.src} 800w`;

const mobile = { media: '(max-width: 800px)', sizes: '(max-width: 540px) min(74vw, 310px), min(80vw, 420px)', srcSet: mobilePosters };
const desktop = { sizes: '(max-height: 820px) min(44vw, 560px), min(48vw, 670px)', srcSet: `${mobilePosters}, ${large.src} 1440w` };

export default function VectorField() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const renderer = useRef<ReturnType<typeof import('./fieldMotion').createField>>(null);

  useEffect(() => {
    const el = canvas.current;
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
    preference();
    motion.addEventListener('change', preference);
    document.addEventListener('visibilitychange', update);
    el.addEventListener('webglcontextlost', lost);
    el.addEventListener('webglcontextrestored', preference);
    return () => {
      observer.disconnect();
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
      renderer.current ??= createField(canvas.current);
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
  return <div className={css.field}>
    <Head>
      <link rel="preload" as="image" media={mobile.media} imageSrcSet={mobile.srcSet} imageSizes={mobile.sizes} fetchPriority="high" />
      <link rel="preload" as="image" media="(min-width: 801px)" imageSrcSet={desktop.srcSet} imageSizes={desktop.sizes} fetchPriority="high" />
    </Head>
    <picture>
      <source {...mobile} />
      <img data-field-poster="" alt="" width={large.width} height={large.height} fetchPriority="high"
        src={medium.src} {...desktop} />
    </picture>
    <canvas ref={canvas} width={1} height={1} aria-hidden="true" data-active={active} />
  </div>;
}
