import React from 'react';
import { formatDocHeadings, labelContentActions } from '../../../site/contentActions';
import classes from './index.module.css';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import Breadcrumb from '@/components/breadcrumb';
import LLMActions, { PageAction, OptionItem } from '@/components/LLMActions';
import { CopyIcon } from '@/components/icons';
import { RightTopArrowIcon } from '@/components/icons/RightTopArrow';
import { OpenAIIcon, ClaudeAIIcon } from '@/components/icons/AI';
import { MILVUS_RAW_DOCS_BASE_URL } from '@/consts/links';
import { resolveRawMarkdownUrl } from '@/utils/rawMarkdownUrl';

export const docPageOptions: OptionItem[] = [
  {
    value: PageAction.CopyPage,
    labelKey: 'pageActions.copyPage.label',
    descKey: 'pageActions.copyPage.desc',
    icon: <CopyIcon />,
  },
  {
    value: PageAction.ViewMarkdown,
    labelKey: 'pageActions.viewMarkdown.label',
    descKey: 'pageActions.viewMarkdown.desc',
    icon: <RightTopArrowIcon />,
  },
  {
    value: PageAction.ChatGPT,
    labelKey: 'pageActions.chatGPT.label',
    descKey: 'pageActions.chatGPT.desc',
    icon: <OpenAIIcon />,
  },
  {
    value: PageAction.ChatClaude,
    labelKey: 'pageActions.chatClaude.label',
    descKey: 'pageActions.chatClaude.desc',
    icon: <ClaudeAIIcon />,
  },
];

const DocHtmlContent = React.memo(function DocHtmlContent({
  htmlContent,
  lang,
  type,
}: {
  htmlContent: string;
  lang: string;
  type: 'doc' | 'api';
}) {
  return (
    <article
      className={clsx('doc-style', 'doc-post-content', {
        'api-reference-wrapper': type === 'api',
      })}
      dangerouslySetInnerHTML={{ __html: labelContentActions(formatDocHeadings(htmlContent, lang), lang) }}
    />
  );
});

interface DocContentPropsType {
  commitPath?: string;
  version: string;
  htmlContent: string;
  mdId: string;
  type: 'doc' | 'api';
  activeLabels: string[];
  latestVersion: string;
  apiCategory?: string;
  lang?: string;
  beforeArticle?: React.ReactNode;
}

export default function DocContent(props: DocContentPropsType) {
  const {
    commitPath = '',
    version,
    htmlContent,
    mdId,
    type,
    activeLabels,
    latestVersion,
    apiCategory,
    lang = 'en',
    beforeArticle,
  } = props;
  const { t: headerTrans } = useTranslation('header', { lng: lang });

  const docLink = lang == 'en' ? `/docs` : `/docs/${lang}`;

  const prefixDocCrumbItems = [
    {
      label: headerTrans('docs'),
      href: version === latestVersion ? docLink : `${docLink}/${version}`,
    },
  ];

  const prefixApiCrumbItems = [
    ...prefixDocCrumbItems,
    {
      label: 'API Reference',
      href: `/api-reference/${apiCategory}/${version}/About.md`,
    },
  ];

  const prefixCrumbItems =
    type === 'doc' ? prefixDocCrumbItems : prefixApiCrumbItems;

  // const contact = {
  //   slack: {
  //     label: "Discuss on Slack",
  //     link: "https://slack.milvus.io/",
  //   },
  //   github: {
  //     label: "Discuss on GitHub",
  //     link: "https://github.com/milvus-io/milvus/issues/",
  //   },
  //   follow: {
  //     label: "Follow up with me",
  //   },
  //   dialog: {
  //     desc: "Please leave your question here and we will be in touch.",
  //     placeholder1: "Your Email*",
  //     placeholder2: "Your Question*",
  //     submit: "Submit",
  //     title: "We will follow up on your question",
  //     invalid: "please input valid email and your question",
  //   },
  //   title: "Didn't find what you need?",
  // };

  return (
    <div className={classes.docPostWrapper}>
      <div className={classes.topBar}>
        <Breadcrumb
          list={[
            ...prefixCrumbItems,
            ...activeLabels.map(v => ({
              label: v,
            })),
          ]}
          lang={lang}
        />
        <LLMActions
          options={docPageOptions}
          githubLink={resolveRawMarkdownUrl(
            commitPath,
            MILVUS_RAW_DOCS_BASE_URL
          )}
        />
      </div>
      {beforeArticle}
      <DocHtmlContent htmlContent={htmlContent} lang={lang} type={type} />
      {/* <ScoredFeedback trans={trans} pageId={mdId} /> */}
    </div>
  );
}
