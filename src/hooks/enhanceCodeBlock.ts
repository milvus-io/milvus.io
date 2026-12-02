import { useEffect } from 'react';
import { copyToCommand } from '../utils/common';
import { checkIconTpl, copyIconTpl } from '../components/icons';
import { useRouter } from 'next/router';
import { formatCodeContent } from '@/utils/code';
import { FILTER_QUERY_KEY } from '@/consts';
import { formatQueryString } from '@/utils';

export const useCopyCode = (codeList = []) => {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const btns = Array.from(document.querySelectorAll('.copy-code-btn'));
    const timers: ReturnType<typeof setTimeout>[] = [];
    const handlers: Array<{ btn: Element; handler: EventListener }> = [];

    btns.forEach((btn, index) => {
      btn.innerHTML = copyIconTpl;

      const handler: EventListener = () => {
        const code = formatCodeContent(codeList[index]);
        copyToCommand(code, () => {
          btns.forEach((v, i) => {
            if (i === index) {
              v.innerHTML = checkIconTpl;

              const timer = setTimeout(() => {
                v.innerHTML = copyIconTpl;
              }, 3000);
              timers.push(timer);
            } else {
              v.innerHTML = copyIconTpl;
            }
          });
        });
      };

      btn.addEventListener('click', handler);
      handlers.push({ btn, handler });
    });

    return () => {
      handlers.forEach(({ btn, handler }) => {
        btn.removeEventListener('click', handler);
      });
      timers.forEach(timer => clearTimeout(timer));
    };
  }, [codeList]);
};

export const buildFilterTabUrl = (
  locationLike: { pathname: string; search: string; hash: string },
  tab: string
): string => {
  const params = new URLSearchParams(locationLike.search);
  params.set(FILTER_QUERY_KEY, tab);
  return `${locationLike.pathname}?${params.toString()}${locationLike.hash || ''}`;
};

// docs tab filter, implement this feature using search parameters
export const useFilter = () => {
  const router = useRouter();
  const { asPath } = router;

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const searchParams = new URLSearchParams(window.location.search).get(
      FILTER_QUERY_KEY
    );

    const filterWrappers = Array.from(document.querySelectorAll('.filter'));
    const filterContents = Array.from(
      document.querySelectorAll(`[class*="filter-"]`)
    );
    const filterLinks: HTMLAnchorElement[] = [];

    filterWrappers.forEach(fw => {
      const fl = fw.querySelectorAll('a');
      fl.forEach(link => {
        filterLinks.push(link);
      });
    });

    if (!filterContents.length || !filterLinks.length) return;

    const curTab = searchParams || formatQueryString(filterLinks[0].hash);

    const filterClickHandler = (params: {
      query: string;
      filterLinks: HTMLAnchorElement[];
      filterContents: Element[];
    }) => {
      const { query, filterLinks, filterContents } = params;
      const currentFilters = filterLinks.filter(
        f => formatQueryString(f.hash) === query
      );
      const currentContents = document.querySelectorAll(
        `.filter-${query.replace('#', '').replace(/%/g, '')}`
      );
      filterLinks.forEach(fl => fl.classList.toggle('active', false));
      currentFilters.forEach(cf => cf.classList.toggle('active', true));
      filterContents.forEach(fc => fc.classList.toggle('active', false));
      currentContents.forEach(c => c.classList.toggle('active', true));
    };

    const handlers: Array<{ link: HTMLAnchorElement; handler: EventListener }> =
      [];

    filterLinks.forEach(a => {
      const queryString = formatQueryString(a.hash);
      const handler: EventListener = (e: Event) => {
        e.preventDefault();
        e.stopPropagation();
        const nextUrl = buildFilterTabUrl(window.location, queryString);
        void router.replace(nextUrl, undefined, {
          shallow: true,
          scroll: false,
        });
        filterClickHandler({
          query: queryString,
          filterLinks,
          filterContents,
        });
      };
      a.addEventListener('click', handler);
      handlers.push({ link: a, handler });
    });

    const containCurTab = filterLinks.some(fl => fl.hash === `#${curTab}`);

    if (containCurTab) {
      for (let fl of filterLinks) {
        if (fl.hash === `#${curTab}`) {
          filterClickHandler({
            query: formatQueryString(fl.hash),
            filterLinks,
            filterContents,
          });
          break;
        }
      }
    } else {
      filterClickHandler({
        query: formatQueryString(filterLinks[0].hash),
        filterLinks,
        filterContents,
      });
    }

    return () => {
      handlers.forEach(({ link, handler }) => {
        link.removeEventListener('click', handler);
      });
    };
  }, [asPath]);
};

export const normalizeCodeFilterKey = (raw?: string | null): string => {
  if (!raw) return '';
  const cleaned = raw
    .trim()
    .replace(/^[?#]+/, '')
    .replace(/%/g, '')
    .toLowerCase();
  if (!cleaned) return '';
  if (cleaned === 'c++') return '?cpp';
  return `?${cleaned}`;
};

export const matchesLanguageClass = (
  classList: { contains: (cls: string) => boolean },
  searchKey: string
): boolean => {
  const lang = normalizeCodeFilterKey(searchKey).replace(/^\?/, '');
  if (!lang) return false;
  if (lang === 'cpp') {
    return (
      classList.contains('language-cpp') || classList.contains('language-c++')
    );
  }
  return classList.contains(`language-${lang}`);
};

export interface CodeBlockGroup {
  wrapper: Element;
  filters: HTMLAnchorElement[];
  codes: Element[];
  firstKey: string;
}

export const collectCodeBlockGroups = (
  filterWrappers: ArrayLike<Element>
): CodeBlockGroup[] => {
  const groups: CodeBlockGroup[] = [];
  Array.from(filterWrappers).forEach(fw => {
    const filters: HTMLAnchorElement[] =
      typeof fw.querySelectorAll === 'function'
        ? Array.from(fw.querySelectorAll('a'))
        : [];
    let firstKey = '';
    filters.forEach(f => {
      const key = normalizeCodeFilterKey(f.getAttribute('href') || f.hash);
      if (!firstKey && key) {
        firstKey = key;
      }
      f['key'] = key;
    });

    const codes: Element[] = [];
    let next = fw.nextElementSibling;
    while (next) {
      if (next.tagName === 'P' && !(next.textContent || '').trim()) {
        next = next.nextElementSibling;
        continue;
      }
      if (next.tagName === 'PRE') {
        const found =
          typeof next.querySelectorAll === 'function'
            ? next.querySelectorAll('[class*="language-"]')
            : [];
        if (found.length) {
          found.forEach(c => codes.push(c));
        } else if (next.className && next.className.includes('language-')) {
          codes.push(next);
        }
        next = next.nextElementSibling;
        continue;
      }
      break;
    }

    groups.push({
      wrapper: fw,
      filters,
      codes,
      firstKey,
    });
  });
  return groups;
};

export const collectScopedCodeBlocks = (
  filterWrappers: ArrayLike<Element>
): Set<Element> => {
  const groups = collectCodeBlockGroups(filterWrappers);
  const set = new Set<Element>();
  groups.forEach(g => g.codes.forEach(c => set.add(c)));
  return set;
};

export const useMultipleCodeFilter = () => {
  const { asPath } = useRouter();
  const SEARCH = 'search';
  useEffect(() => {
    const setSearch = (val: string) =>
      window.localStorage.setItem(SEARCH, normalizeCodeFilterKey(val));
    const getSearch = () => {
      return normalizeCodeFilterKey(window.localStorage.getItem(SEARCH));
    };

    const allContents = document.querySelectorAll(`[class*="language-"]`);
    if (!allContents.length) return;

    const filterWrappers = document.querySelectorAll('.multipleCode');
    if (!filterWrappers.length) {
      allContents.forEach(c => c.classList.toggle('active', true));
      return;
    }

    const groups = collectCodeBlockGroups(filterWrappers);

    const allGroupedCodes = new Set<Element>();
    groups.forEach(g => g.codes.forEach(c => allGroupedCodes.add(c)));

    // Standalone code blocks outside .multipleCode groups always stay visible
    allContents.forEach(c => {
      if (!allGroupedCodes.has(c)) {
        c.classList.toggle('active', true);
      }
    });

    const allFilters = groups.flatMap(g => g.filters);
    const languageList = Array.from(
      new Set(allFilters.map(f => f['key']).filter(Boolean))
    );
    const firstGlobalSearch = groups[0]?.firstKey || '';

    const clickEventHandler = (targetSearch?: string | null) => {
      const search = normalizeCodeFilterKey(targetSearch);
      if (!search) return;
      setSearch(search);

      groups.forEach(group => {
        const hasMatchingTab = group.filters.some(f => f['key'] === search);
        const activeKey = hasMatchingTab
          ? search
          : group.filters.find(f => f.classList.contains('active'))?.['key'] ||
            group.firstKey;

        group.filters.forEach(f => {
          f.classList.toggle('active', f['key'] === activeKey);
        });

        group.codes.forEach(c => {
          c.classList.toggle(
            'active',
            matchesLanguageClass(c.classList, activeKey)
          );
        });
      });
    };

    const handlers: Array<{ wrapper: Element; handler: EventListener }> = [];

    filterWrappers.forEach(w => {
      const handler: EventListener = (e: Event) => {
        e.preventDefault();
        if (e.target instanceof HTMLAnchorElement && e.target.tagName === 'A') {
          clickEventHandler(e.target.getAttribute('href') || e.target.hash);
        }
      };
      w.addEventListener('click', handler);
      handlers.push({ wrapper: w, handler });
    });

    if (typeof window !== 'undefined') {
      const cacheSearch = getSearch();
      let localSearch = '';
      if (cacheSearch && languageList.includes(cacheSearch)) {
        localSearch = cacheSearch;
      } else {
        localSearch = firstGlobalSearch;
      }
      if (localSearch) {
        clickEventHandler(localSearch);
      }
    }

    return () => {
      handlers.forEach(({ wrapper, handler }) => {
        wrapper.removeEventListener('click', handler);
      });
    };
  }, [asPath]);
};
