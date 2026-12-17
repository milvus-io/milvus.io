import { activateHandoff, analyticsConsent, contentDimensions, pushGrowthEvent } from './growth-measurement';
import {
  ACQUISITION_KEYS,
  AcquisitionParams,
  buildCloudEntryUrl,
  normalizeAttributionPage,
  parseCloudEntryUrl,
  parseZillizEntryUrl,
} from './cloud-attribution';

export type TrackedCloudLinks = WeakMap<
  HTMLAnchorElement,
  {
    original: string;
    decorated?: string;
    originalRel: string | null;
    originalPolicy: string | null;
    decoratedRel: string;
  }
>;

// One path for React CTAs and links rendered from documentation HTML alike.
export function trackCloudLinks(
  root: HTMLElement,
  page: string,
  acquisition: AcquisitionParams,
  links: TrackedCloudLinks,
  context: Record<string, string> = {}
): () => void {
  const prepare = (anchor: HTMLAnchorElement) => {
    if (anchor.hasAttribute('download') || anchor.closest('pre, code')) return;
    const current = anchor.getAttribute('href');
    if (!current) return;
    const previous = links.get(anchor);
    const original = previous?.decorated === current ? previous.original : current;
    const currentRel = anchor.getAttribute('rel');
    const currentPolicy = anchor.getAttribute('referrerpolicy');
    if (!parseCloudEntryUrl(original) && !parseZillizEntryUrl(original)) {
      // A reused anchor may now point outside Cloud. Restore only attributes
      // we still own; do not overwrite new values supplied by React/content.
      if (previous) {
        if (currentRel === previous.decoratedRel) {
          if (previous.originalRel === null) anchor.removeAttribute('rel');
          else anchor.setAttribute('rel', previous.originalRel);
        }
        if (currentPolicy === 'strict-origin-when-cross-origin') {
          if (previous.originalPolicy === null) anchor.removeAttribute('referrerpolicy');
          else anchor.setAttribute('referrerpolicy', previous.originalPolicy);
        }
        links.delete(anchor);
      }
      return;
    }
    // Cloud may use the referring origin as a second source signal. Send only
    // the origin across domains, while keeping new tabs isolated from this page.
    const rel = (currentRel || '')
      .split(/\s+/)
      .filter(token => token && token.toLowerCase() !== 'noreferrer');
    if (!rel.some(token => token.toLowerCase() === 'noopener')) rel.push('noopener');
    const value = rel.join(' ');
    const state = {
      original,
      decorated: previous?.decorated === current ? current : undefined,
      originalRel: previous && currentRel === previous.decoratedRel ? previous.originalRel : currentRel,
      originalPolicy: previous && currentPolicy === 'strict-origin-when-cross-origin' ? previous.originalPolicy : currentPolicy,
      decoratedRel: value,
    };
    links.set(anchor, state);
    if (currentRel !== value) anchor.setAttribute('rel', value);
    if (anchor.referrerPolicy !== 'strict-origin-when-cross-origin') {
      anchor.referrerPolicy = 'strict-origin-when-cross-origin';
    }
    return state;
  };

  // Initial rendering and DOM updates only apply the referrer policy.
  // Build an attributed URL when the visitor interacts with a link.
  const decorate = (anchor: HTMLAnchorElement) => {
    const state = prepare(anchor);
    if (!state) return;
    const { original } = state;
    const marketing = parseZillizEntryUrl(original);
    const { utmCampaign, utmSource, utmMedium, utmContent } = anchor.dataset;
    const referral = utmCampaign ? parseCloudEntryUrl(original) : undefined;
    if (referral && utmCampaign) {
      referral.searchParams.set('utm_source', utmSource ?? 'milvusio');
      referral.searchParams.set('utm_medium', utmMedium ?? 'referral');
      referral.searchParams.set('utm_campaign', utmCampaign);
      if (utmContent !== undefined || utmMedium === undefined) {
        referral.searchParams.set('utm_content', utmContent ?? page);
      }
    }
    const entry = marketing ?? new URL(buildCloudEntryUrl(
      referral?.toString() || original,
      page,
      acquisition,
      anchor.dataset.entryButton
    ));
    if (marketing) {
      if (Object.keys(acquisition).length) ACQUISITION_KEYS.forEach(key => entry.searchParams.delete(key));
      Object.entries(acquisition).forEach(([key, value]) => entry.searchParams.set(key, value));
      entry.searchParams.set('entry_site', 'milvus.io');
      entry.searchParams.set('entry_page', normalizeAttributionPage(page));
      entry.searchParams.set('entry_button', anchor.dataset.entryButton || 'milvus_to_zilliz');
    }
    // China destinations receive acquisition and entry fields only.
    if (['cloud.zilliz.com', 'zilliz.com', 'www.zilliz.com'].includes(entry.hostname)) {
      Object.entries(context).forEach(([key, value]) => entry.searchParams.set(key, value));
      entry.searchParams.delete('handoff_id');
      entry.searchParams.delete('handoff_at');
      entry.searchParams.set('analytics_consent', analyticsConsent());
    }
    const decorated = entry.toString();
    links.set(anchor, { ...state, decorated });
    if (decorated !== anchor.getAttribute('href')) anchor.setAttribute('href', decorated);
    return decorated;
  };

  const scan = (element: Element, resetHref = false) => {
    const visit = (anchor: HTMLAnchorElement) => {
      const state = links.get(anchor);
      if (resetHref && state?.decorated === anchor.getAttribute('href')) {
        anchor.setAttribute('href', state.original);
      }
      prepare(anchor);
    };
    if (element instanceof HTMLAnchorElement) visit(element);
    element.querySelectorAll<HTMLAnchorElement>('a[href]').forEach(visit);
  };

  scan(root, true);
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes' && record.target instanceof HTMLAnchorElement) {
        const state = links.get(record.target);
        const ownedWrite = state && (
          (record.attributeName === 'href' && state.decorated === record.target.getAttribute('href')) ||
          (record.attributeName === 'rel' && state.decoratedRel === record.target.getAttribute('rel')) ||
          (record.attributeName === 'referrerpolicy' && record.target.referrerPolicy === 'strict-origin-when-cross-origin')
        );
        if (!ownedWrite) prepare(record.target);
      }
      for (const node of record.addedNodes) {
        if (node instanceof Element) scan(node);
      }
    }
  });
  observer.observe(root, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['href', 'rel', 'referrerpolicy'],
  });

  const findAnchor = (event: Event) => {
    const node = event.target;
    const element = node instanceof Element ? node : (node as Node)?.parentElement;
    const anchor = element?.closest('a[href]');
    return anchor instanceof HTMLAnchorElement ? anchor : undefined;
  };

  const onContextMenu = (event: MouseEvent) => {
    const anchor = findAnchor(event);
    if (anchor) decorate(anchor);
  };

  const onDragStart = (event: DragEvent) => {
    const anchor = findAnchor(event);
    const href = anchor && decorate(anchor);
    if (href && event.dataTransfer) {
      event.dataTransfer.setData('text/uri-list', href);
      event.dataTransfer.setData('text/plain', href);
    }
  };

  const onNavigate = (event: MouseEvent) => {
    if (event.defaultPrevented || (event.type === 'auxclick' ? event.button !== 1 : event.button !== 0)) return;
    const anchor = findAnchor(event);
    const href = anchor && decorate(anchor);
    if (!anchor || !href) return;
    const cloud = parseCloudEntryUrl(href);
    if (!cloud) {
      const marketing = parseZillizEntryUrl(href);
      if (marketing && !anchor.closest('[data-track]')) pushGrowthEvent('cta_link_click', {
        ...contentDimensions('milvus.io', '/' + page.replace(/^homepage$/, '')),
        cta_action: 'zilliz_visit', cta_destination: marketing.origin + marketing.pathname,
        cta_location: anchor.dataset.ctaLocation || (anchor.closest('header') ? 'header' : anchor.closest('footer') ? 'footer' : 'content'),
        entry_button: marketing.searchParams.get('entry_button') || 'milvus_to_zilliz',
        link_url: marketing.origin + marketing.pathname,
      });
      return;
    }
    if (cloud.hostname !== 'cloud.zilliz.com') return;
    const activation = activateHandoff(cloud);
    const decorated = cloud.toString();
    links.set(anchor, { ...links.get(anchor)!, decorated });
    anchor.setAttribute('href', decorated);
    const location = anchor.dataset.ctaLocation || (anchor.closest('header') ? 'header' : anchor.closest('footer') ? 'footer' : 'content');
    const signup = cloud.pathname.replace(/\/$/, '') === '/signup';
    pushGrowthEvent(signup ? 'cta_zilliz_signup_click' : 'cta_link_click', {
      ...contentDimensions('milvus.io', '/' + page.replace(/^homepage$/, '')), ...activation,
      cta_location: location, cta_action: signup ? 'cloud_signup' : 'cloud_login',
      cta_destination: cloud.origin + cloud.pathname,
      entry_button: cloud.searchParams.get('entry_button') || `milvus_${location}_cloud`,
      link_url: cloud.origin + cloud.pathname,
    });
  };
  root.addEventListener('click', onNavigate, true);
  root.addEventListener('auxclick', onNavigate, true);
  root.addEventListener('contextmenu', onContextMenu, true);
  root.addEventListener('dragstart', onDragStart, true);

  return () => {
    observer.disconnect();
    root.removeEventListener('click', onNavigate, true);
    root.removeEventListener('auxclick', onNavigate, true);
    root.removeEventListener('contextmenu', onContextMenu, true);
    root.removeEventListener('dragstart', onDragStart, true);
  };
}
