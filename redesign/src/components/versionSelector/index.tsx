import classes from './index.module.css';
import Link from 'next/link';
import clsx from 'clsx';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { AllMdVersionIdType, ApiReferenceRouteEnum } from '@/types/docs';
import { generateVersionSelectOptions } from '@/utils';
import { useGlobalLocale } from '@/hooks/use-global-locale';
import { LanguageEnum } from '@/types/localization';
import {
  DISABLED_LANGUAGE_SELECTOR_VERSIONS,
  DOCS_LANGUAGE_DISABLED_MAP,
} from '@/components/localization/const';

interface VersionSelectorProps {
  versions: string[];
  curVersion: string;
  latestVersion: string;
  type: 'doc' | 'api';
  currentMdId: string;
  homepageConf: {
    label: string;
    link: string;
  };
  mdListData: AllMdVersionIdType[];
  category?: ApiReferenceRouteEnum;
  apiRelativePath?: string;
  lang?: LanguageEnum;
}

export default function VersionSelector(props: VersionSelectorProps) {
  const {
    versions,
    curVersion,
    latestVersion,
    type,
    currentMdId,
    homepageConf,
    mdListData,
    category,
    apiRelativePath,
    lang,
  } = props;
  const { changeLocale } = useGlobalLocale();

  const links = useMemo(() => {
    const isLocaleSupportedForVersion = (targetVersion: string) => {
      if (!lang || lang === LanguageEnum.ENGLISH) {
        return true;
      }
      if (DISABLED_LANGUAGE_SELECTOR_VERSIONS.includes(targetVersion)) {
        return false;
      }
      const disabledForVersion = DOCS_LANGUAGE_DISABLED_MAP[targetVersion] || [];
      return !disabledForVersion.includes(lang);
    };

    return generateVersionSelectOptions({
      versions,
      currentMdId,
      mdListData,
      latestVersion,
      type,
      category,
      apiRelativePath,
      lang,
      isLocaleSupportedForVersion,
    });
  }, [
    currentMdId,
    mdListData,
    latestVersion,
    versions,
    category,
    type,
    apiRelativePath,
    lang,
  ]);

  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  // Close on outside click / Escape
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleVersionClick = (fallbackToEnglish?: boolean) => {
    // Only reset locale when switching a localized doc to an English-only
    // version; never overwrite the saved locale on API reference pages or
    // versions that support the active language.
    if (type === 'doc' && fallbackToEnglish) {
      changeLocale(LanguageEnum.ENGLISH);
    }
    setOpen(false);
  };

  return (
    <div className={classes.selectorWrapper}>
      <Link
        prefetch={false}
        href={homepageConf.link}
        className={clsx(classes.homeBtn, {
          [classes.docHomeButton]: type === 'doc',
          [classes.apiHomeButton]: type === 'api',
        })}
      >
        {type === 'api' && <ArrowLeft size={14} aria-hidden="true" />}
        {type === 'api' ? homepageConf.label.replace(/^<\s*/, '') : homepageConf.label}
      </Link>

      <div className={classes.selectRoot} ref={wrapperRef}>
        <button
          type="button"
          className={classes.selectTrigger}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen(o => !o)}
        >
          <span>{curVersion}</span>
          <ChevronDown
            className={clsx(classes.chevron, { [classes.chevronOpen]: open })}
            size={14}
          />
        </button>
        {/*
          The menu is always rendered (just visually hidden when closed) so the
          version <a href> links are present in the SSR HTML for crawlers.
        */}
        <ul
          className={clsx(classes.selectMenu, { [classes.selectMenuOpen]: open })}
          role="listbox"
          aria-hidden={!open}
        >
          {links.map(v => {
            const isCurrent = v.label === curVersion;
            return (
              <li key={v.label} role="option" aria-selected={isCurrent}>
                <Link
                  prefetch={false}
                  href={v.href}
                  className={clsx(classes.versionLink, {
                    [classes.versionLinkActive]: isCurrent,
                  })}
                  tabIndex={open ? 0 : -1}
                  onClick={() => handleVersionClick(v.fallbackToEnglish)}
                >
                  {v.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
