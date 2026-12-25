import { LanguageEnum } from '@/types/localization';

export const DISCORD_INVITE_URL = `https://milvus.io/discord`;
export const MEETUP_URL = 'https://www.meetup.com/pro/unstructureddata';

export const MILVUS_CODELAB_LINK = 'https://codelabs.milvus.io';
export const MILVUS_VIDEO_LINK =
  'https://www.youtube.com/c/MilvusVectorDatabase';
export const MILVUS_SLACK_LINK = 'https://milvus.io/slack';
export const MILVUS_SLACK_JP_LINK = 'https://milvus.io/slack-jp';
export const getMilvusSlackLink = (locale?: string) =>
  locale === LanguageEnum.JAPANESE ? MILVUS_SLACK_JP_LINK : MILVUS_SLACK_LINK;
export const MILVUS_FORUM_LINK = 'https://discuss.milvus.io';
export const MILVUS_TWITTER_LINK = 'https://twitter.com/milvusio';
export const MILVUS_YOUTUBE_CHANNEL_LINK =
  'https://www.youtube.com/channel/UCMCo_F7pKjMHBlfyxwOPw-g';

export const GITHUB_ATTU_LINK = 'https://github.com/zilliztech/attu';
export const GITHUB_VTS_LINK = 'https://github.com/zilliztech/vts';
export const GITHUB_DEEP_SEARCHER_LINK =
  'https://github.com/zilliztech/deep-searcher';
export const GITHUB_CLAUDE_CONTEXT_LINK =
  'https://github.com/zilliztech/claude-context';
export const GITHUB_MILVUS_CLI_LINK =
  'https://github.com/zilliztech/milvus_cli';
export const GITHUB_MILVUS_BACKUP_LINK =
  'https://github.com/zilliztech/milvus-backup';
export const GITHUB_MILVUS_LINK = 'https://github.com/milvus-io/milvus';
export const GITHUB_MILVUS_COMMUNITY_LINK =
  'https://github.com/milvus-io/milvus/discussions';

export const CLOUD_SIGNUP_LINK = 'https://cloud.zilliz.com/signup';
export const CLOUD_SIGNIN_LINK = 'https://cloud.zilliz.com/signin';
export const CN_CLOUD_SIGNUP_LINK = 'https://cloud.zilliz.com.cn/signup';
export const CN_CLOUD_SIGNIN_LINK = 'https://cloud.zilliz.com.cn/signin';

export const ZILLIZ_LEARN_LINK = 'https://zilliz.com/learn';
export const ZILLIZ_VS_MILVUS_LINK = 'https://zilliz.com/zilliz-vs-milvus';

export const MILVUS_PY_MILVUS = 'https://github.com/milvus-io/pymilvus';
export const MILVUS_LINKEDIN_URL =
  'https://www.linkedin.com/company/the-milvus-project/';

export const MILVUS_DOCS_OVERVIEW_LINK = 'https://milvus.io/docs/overview.md';

export const MILVUS_INTEGRATION_LANGCHAIN_LINK =
  'https://milvus.io/docs/integrate_with_langchain.md';
export const MILVUS_INTEGRATION_LLAMA_INDEX_LINK =
  'https://milvus.io/docs/integrate_with_llamaindex.md';
export const MILVUS_INTEGRATION_OPENAI_LINK =
  'https://milvus.io/docs/integrate_with_openai.md';
export const MILVUS_INTEGRATION_HUGGING_FACE_LINK =
  'https://milvus.io/docs/integrate_with_hugging-face.md';
export const MILVUS_INTEGRATION_DSPY_LINK =
  'https://milvus.io/docs/integrate_with_dspy.md';
export const MILVUS_INTEGRATION_HAYSTACK_LINK =
  'https://milvus.io/docs/integrate_with_haystack.md';
export const MILVUS_INTEGRATION_RAGAS_LINK =
  'https://milvus.io/docs/integrate_with_ragas.md';
export const MILVUS_INTEGRATION_MEMGPT_LINK =
  'https://milvus.io/docs/integrate_with_memgpt.md';

export const GET_START_LINK = (lang: string) =>
  `/docs/${lang !== 'en' ? `${lang}/` : ''}quickstart.md`;
export const LEARN_MORE_LINK = (lang: string) =>
  `/docs/${lang !== 'en' ? `${lang}/` : ''}overview.md`;

export const MILVUS_BILIBILI_LINK =
  'https://space.bilibili.com/1058892339/upload/video';

export const MILVUS_RAW_DOCS_BASE_URL =
  'https://raw.githubusercontent.com/milvus-io/milvus-docs/refs/heads';
export const MILVUS_RAW_BLOGS_BASE_URL =
  'https://raw.githubusercontent.com/milvus-io/community/refs/heads/master/blog/en/';
