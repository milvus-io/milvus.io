import '@docsearch/css/dist/_variables.css';
import '@docsearch/css/dist/button.css';
import { Search as SearchIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LanguageEnum } from '@/types/localization';
import type { AlgoliaSearch } from './agloia';
import classes from './agloia.module.css';

let loadedSearch: typeof AlgoliaSearch | undefined;

export default function DocsSearch({
  locale = LanguageEnum.ENGLISH,
  version,
}: {
  locale?: LanguageEnum;
  version: string;
}) {
  const { t } = useTranslation('common', { lng: locale });
  const [Search, setSearch] = useState(() => loadedSearch);

  useEffect(() => {
    if (Search) return;

    let active = true;
    const load = async () => {
      try {
        const { AlgoliaSearch } = await import('./agloia');
        loadedSearch = AlgoliaSearch;
        if (active) setSearch(() => AlgoliaSearch);
      } catch (error) {
        if (active) console.error('Unable to load docs search', error);
      }
    };

    const idleCallback = window.requestIdleCallback?.(load, { timeout: 2500 });
    const timeout =
      idleCallback === undefined ? window.setTimeout(load, 1500) : undefined;

    return () => {
      active = false;
      if (idleCallback === undefined) window.clearTimeout(timeout);
      else window.cancelIdleCallback(idleCallback);
    };
  }, [Search]);

  return (
    <div className={classes.DocSearchWrapper}>
      {Search ? (
        <Search version={version} locale={locale} />
      ) : (
        <button
          type="button"
          className="DocSearch DocSearch-Button"
          disabled
          aria-label={t('v3trans.algolia.button.buttonAriaLabel')}
        >
          <span className="DocSearch-Button-Container">
            <SearchIcon className="DocSearch-Search-Icon" aria-hidden="true" />
            <span className="DocSearch-Button-Placeholder">
              {t('v3trans.algolia.button.buttonText')}
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
