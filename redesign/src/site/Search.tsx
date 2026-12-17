import { useEffect, useId, useRef, useState } from 'react';
import { BookOpen, FileText, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useGlobalLocale } from '@/hooks/use-global-locale';

type Result = { title: string; href: string; type: 'docs' | 'blog' };

export default function SiteSearch() {
  const { locale, getLocalePath } = useGlobalLocale();
  const { t } = useTranslation('common', { lng: locale });
  const { t: home } = useTranslation('home', { lng: locale });
  const { t: nav } = useTranslation('header', { lng: locale });
  const label = t('v3trans.algolia.button.buttonText');
  const dialog = useRef<HTMLDialogElement>(null);
  const listId = useId();
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<Result[]>([]);
  const [status, setStatus] = useState('idle');
  const [selected, setSelected] = useState(0);
  const defaults: Result[] = [
    { title: home('buttons.quickStart'), href: getLocalePath('/docs/quickstart.md'), type: 'docs' },
    { title: nav('intro.definition'), href: getLocalePath('/docs/overview.md'), type: 'docs' },
    { title: home('developSection.hybridSearch'), href: getLocalePath('/docs/multi-vector-search.md'), type: 'docs' },
    { title: nav('blog'), href: getLocalePath('/blog'), type: 'blog' },
  ];
  const results = query.trim() ? hits : defaults;
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        if (!dialog.current.open && document.querySelector('button.DocSearch-Button:not(:disabled)')) return;
        event.stopPropagation();
        event.preventDefault();
        dialog.current?.showModal();
      }
    }
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, []);
  useEffect(() => {
    if (!query.trim()) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q: query, lang: locale });
        const response = await fetch('/api/search?' + params, { signal: controller.signal });
        if (!response.ok) throw new Error('Search unavailable');
        const data = await response.json();
        if (controller.signal.aborted) return;
        setHits(data);
        setStatus(data.length ? 'ready' : 'empty');
      } catch {
        if (!controller.signal.aborted) setStatus('error');
      }
    }, 140);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query, locale]);
  return <>
    <button className="mv-icon" aria-label={label} title={label + ' (⌘ K)'} onClick={() => dialog.current.showModal()}>
      <Search size={19} />
    </button>
    <dialog className="mv-search" ref={dialog} aria-label={label} onClick={event => {
      if (event.target === dialog.current) dialog.current.close();
    }}>
      <div>
        <div className="mv-input">
          <Search size={21} />
          <input autoFocus type="text" inputMode="search" role="combobox" aria-autocomplete="list"
            aria-controls={listId} aria-expanded={results.length > 0}
            aria-activedescendant={results[selected] ? listId + '-' + selected : undefined}
            aria-label={label} placeholder={label + ' Milvus'} value={query}
            onChange={event => {
              setQuery(event.target.value);
              setHits([]);
              setSelected(0);
              setStatus(event.target.value.trim() ? 'loading' : 'idle');
            }}
            onKeyDown={event => {
              if (event.nativeEvent.isComposing || !results.length) return;
              if (event.key === 'Enter' && results[selected]) window.location.assign(results[selected].href);
              if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
              event.preventDefault();
              const next = (selected + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
              setSelected(next);
              dialog.current.querySelectorAll('a')[next].scrollIntoView({ block: 'nearest' });
            }} />
          <button className="mv-icon" aria-label={t('v3trans.algolia.modal.searchBox.cancelButtonText')}
            onClick={() => dialog.current.close()}><X size={19} /></button>
        </div>
        <div className="mv-results" aria-live="polite">
          {status === 'loading' && <p>{t('status.wait')}</p>}
          {status === 'error' && <p>{t('v3trans.algolia.modal.errorScreen.titleText')}</p>}
          {status === 'empty' && <p>{t('v3trans.algolia.modal.noResultsScreen.noResultsText')} “{query}”</p>}
          <div id={listId} role="listbox" aria-label={label} hidden={!results.length}>
          {results.map(({ href, title, type }, index) => <a key={href} href={href} tabIndex={-1}
            id={listId + '-' + index} role="option" aria-selected={selected === index}
            onMouseMove={() => setSelected(index)} data-selected={selected === index}>
            {type === 'docs' ? <BookOpen size={18} /> : <FileText size={18} />}
            <span>{title}</span><small>{nav(type)}</small>
          </a>)}
          </div>
        </div>
      </div>
    </dialog>
  </>;
}
