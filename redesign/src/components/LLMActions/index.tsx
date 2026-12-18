import React, { useState, useRef, useEffect, ReactNode } from 'react';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import classes from './index.module.css';
import { CopyIcon, CheckIcon, LoadingIcon } from '@/components/icons';
import { copyToCommand } from '@/utils/common';
import { useGlobalLocale } from '@/hooks/use-global-locale';
import { LanguageEnum } from '@/types/localization';
import { useRouter } from 'next/router';
import { ABSOLUTE_BASE_URL } from '@/consts';

enum PageAction {
  CopyPage = 'copy-page',
  ViewMarkdown = 'view-markdown',
  ChatGPT = 'chat-chatgpt',
  ChatClaude = 'chat-claude',
  ChatGemini = 'chat-gemini',
}

type CopyStatus = 'idle' | 'loading' | 'success';

export interface OptionItem {
  value: PageAction;
  labelKey: string;
  descKey: string;
  icon?: ReactNode;
}

interface LLMActionsProps {
  options: OptionItem[];
  githubLink?: string;
  classes?: {
    root?: string;
  };
  mdContent?: string;
}

export { PageAction };

export default function LLMActions(props: LLMActionsProps) {
  const {
    options,
    githubLink,
    classes: customClasses,
    mdContent: propsMdContent = '',
  } = props;
  const { root = '' } = customClasses || {};
  const { locale } = useGlobalLocale();
  const { t } = useTranslation('llm', { lng: locale });
  const { asPath } = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle');
  const toggleRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const cacheKey = `${asPath}::${githubLink || ''}::${propsMdContent}`;
  const [mdCache, setMdCache] = useState<{ key: string; content: string }>({
    key: cacheKey,
    content: propsMdContent,
  });
  const mdContent = mdCache.key === cacheKey ? mdCache.content : propsMdContent;
  const abortControllerRef = useRef<AbortController | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestSeqRef = useRef(0);

  const defaultOption = options[0];

  // Cancel in-flight fetches and reset transient UI state on navigation or link change
  useEffect(() => {
    requestSeqRef.current += 1;
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    setMdCache(prev =>
      prev.key === cacheKey ? prev : { key: cacheKey, content: propsMdContent }
    );
    setCopyStatus('idle');
    setIsOpen(false);

    return () => {
      requestSeqRef.current += 1;
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
        resetTimerRef.current = null;
      }
    };
  }, [cacheKey, propsMdContent]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleCopyPage = async () => {
    const currentRequestSeq = ++requestSeqRef.current;
    abortControllerRef.current?.abort();
    const controller =
      typeof AbortController !== 'undefined' ? new AbortController() : null;
    abortControllerRef.current = controller;

    try {
      setCopyStatus('loading');
      let content = mdContent;

      if (!content && githubLink) {
        const response = await fetch(
          githubLink,
          controller ? { signal: controller.signal } : undefined
        );
        if (!response.ok) {
          throw new Error('Failed to fetch Markdown content');
        }
        content = await response.text();
        if (
          controller?.signal.aborted ||
          currentRequestSeq !== requestSeqRef.current
        ) {
          return;
        }
        setMdCache({ key: cacheKey, content });
      }

      if (!content) {
        throw new Error('No Markdown content found');
      }

      await copyToCommand(content);
      if (
        controller?.signal.aborted ||
        currentRequestSeq !== requestSeqRef.current
      ) {
        return;
      }
      setCopyStatus('success');
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = setTimeout(() => {
        if (currentRequestSeq === requestSeqRef.current) {
          setCopyStatus('idle');
        }
        resetTimerRef.current = null;
      }, 3000);
    } catch (error) {
      if (
        controller?.signal.aborted ||
        currentRequestSeq !== requestSeqRef.current ||
        (error as { name?: string })?.name === 'AbortError'
      ) {
        return;
      }
      console.error('Error copying Markdown file:', error);
      setCopyStatus('idle');
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  };

  const handleAction = async (value: PageAction) => {
    const preFilledPrompt = t('pageActions.prompt', {
      url: `${ABSOLUTE_BASE_URL}${asPath}`,
    });

    switch (value) {
      case PageAction.CopyPage: {
        await handleCopyPage();
        break;
      }
      case PageAction.ViewMarkdown: {
        if (githubLink) {
          window.open(githubLink, '_blank');
        }
        break;
      }
      case PageAction.ChatGPT: {
        window.open(
          `https://chatgpt.com/?q=${encodeURIComponent(preFilledPrompt)}`,
          '_blank'
        );
        break;
      }
      case PageAction.ChatClaude: {
        window.open(
          `https://claude.ai/new?q=${encodeURIComponent(preFilledPrompt)}`,
          '_blank'
        );
        break;
      }
      case PageAction.ChatGemini: {
        window.open(
          `https://gemini.google.com/app?q=${encodeURIComponent(preFilledPrompt)}`,
          '_blank'
        );
        break;
      }
    }

    setIsOpen(false);
  };

  const handleDefaultClick = () => {
    handleAction(defaultOption.value);
  };

  const toggleDropdown = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(prev => !prev);
  };

  const renderButtonIcon = () => {
    if (copyStatus === 'loading') {
      return <LoadingIcon />;
    }
    if (copyStatus === 'success') {
      return <CheckIcon />;
    }
    return <CopyIcon />;
  };

  if (locale !== LanguageEnum.ENGLISH) {
    return null;
  }

  return (
    <div className={clsx(classes.container, 'mv-llm-actions', root)} ref={containerRef}
      onKeyDown={event => {
        if (isOpen && event.key === 'Escape') {
          setIsOpen(false);
          toggleRef.current?.focus();
        }
      }}>
      <div className={classes.splitButton}>
        <button
          className={classes.mainButton}
          onClick={handleDefaultClick}
          title={t(defaultOption.descKey)}
          disabled={copyStatus === 'loading' || (!mdContent && !githubLink)}
        >
          <span
            className={clsx(classes.buttonIcon, {
              [classes.spinning]: copyStatus === 'loading',
            })}
          >
            {renderButtonIcon()}
          </span>
          <span>{t(defaultOption.labelKey)}</span>
        </button>
        <button
          className={classes.dropdownToggle}
          ref={toggleRef}
          aria-label="More page actions"
          onClick={toggleDropdown}
          aria-expanded={isOpen}
        >
          <span
            className={clsx(classes.chevron, {
              [classes.chevronOpen]: isOpen,
            })}
            aria-hidden="true"
          >
            ▾
          </span>
        </button>
      </div>

      {isOpen && (
        <div className={classes.dropdown}>
          {options.map(option => (
            <button
              key={option.value}
              className={classes.dropdownItem}
              onClick={() => handleAction(option.value)}
            >
              <span className={classes.itemIcon}>{option.icon}</span>
              <div className={classes.itemContent}>
                <span className={classes.itemLabel}>{t(option.labelKey)}</span>
                <span className={classes.itemDesc}>{t(option.descKey)}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
