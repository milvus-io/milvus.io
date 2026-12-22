import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { LocalizedAnchor } from '@/components/localizedLinks';
import { CLOUD_SIGNUP_LINK } from '@/consts';
import css from './home.module.css';

export type Headline = { label: string; link: string; tag?: string };

export default function Announcements({ items, labels, version, release, releaseLink, cloudOffer }: {
  version: string;
  release: string;
  releaseLink: string;
  cloudOffer: string;
  items: Headline[];
  labels: [string, string];
}) {
  const [index, setIndex] = useState(0);
  const bar = useRef<HTMLDivElement>(null);
  const slides: Headline[] = [
    { tag: 'Zilliz Cloud', label: cloudOffer, link: CLOUD_SIGNUP_LINK },
    ...items,
    { tag: 'Milvus ' + version, label: release, link: releaseLink },
  ];
  const count = slides.length;

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const timer = window.setInterval(() => {
      if (document.hidden || motion.matches || bar.current?.matches(':hover, :focus-within')) return;
      setIndex(i => (i + 1) % count);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [count]);

  return <div className={css.announcements} ref={bar} id="announcements">
    <div className={css.notices}>
      {slides.map(({ link, tag, label }, i) => {
        const external = /^https?:/i.test(link);
        const cloud = link === CLOUD_SIGNUP_LINK;
        return <LocalizedAnchor key={link} href={link} aria-hidden={i !== index}
          data-utm-campaign={cloud ? 'milvus_homepage_announcement' : undefined}
          data-utm-content={cloud ? 'homepage' : undefined}
          target={external ? '_blank' : undefined} rel={external ? 'noopener' : undefined}>
          {tag && <bdi>{tag}</bdi>}
          <span dir="auto">{label}</span>
          {external
            ? !/[→↗]\s*$/.test(label) && <ArrowUpRight size={15} aria-hidden="true" />
            : <ArrowRight size={15} aria-hidden="true" />}
        </LocalizedAnchor>;
      })}
    </div>
    <div className={css.noticeControls}>
      <button type="button" aria-label={labels[0]} onClick={() => setIndex((index + count - 1) % count)}>
        <ChevronLeft size={15} aria-hidden="true" />
      </button>
      <button type="button" aria-label={labels[1]} onClick={() => setIndex((index + 1) % count)}>
        <ChevronRight size={15} aria-hidden="true" />
      </button>
    </div>
  </div>;
}
