import LeftNavSection from '@/parts/docs/leftNavTree';
import { useTranslation } from 'react-i18next';
import Aside from '@/components/aside';
import { markdownToHtml } from '@/utils/markdown';
import classes from '@/styles/docDetail.module.css';
import DocLayout from '@/components/layout/docLayout';
import DocContent from '@/parts/docs/docContent';
import { useMemo } from 'react';
import {
  generateApiMenuAndContentDataOfAllVersions,
  generateApiMenuAndContentDataOfSingleVersion,
  generateApiReferenceVersionsInfo,
  generateSingleApiDocContent,
} from '@/utils/apiReference';
import {
  ApiFileDateInfoType,
  ApiReferenceLanguageEnum,
  ApiReferenceRouteEnum,
  FinalMenuStructureType,
  AllMdVersionIdType,
  ApiReferenceMetaInfoEnum,
} from '@/types/docs';
import { GetStaticProps } from 'next';
import { useCopyCode } from '@/hooks/enhanceCodeBlock';
import {
  SLACK_INVITE_URL,
  GITHUB_EDIT_API_JAVA_URL,
  GITHUB_EDIT_API_PYTHON_URL,
  GITHUB_EDIT_API_GO_URL,
  GITHUB_EDIT_API_NODE_URL,
  GITHUB_EDIT_API_CSHARP_URL,
  GITHUB_EDIT_API_CPP_URL,
  GITHUB_EDIT_API_RUST_URL,
  GITHUB_EDIT_API_RESTFUL_URL,
  GITHUB_DISCUSSION_URL,
  GITHUB_BUG_REPORT_URL,
} from '@/consts/externalLinks';
import { formatApiRelativePath } from '@/utils';
import { ABSOLUTE_BASE_URL } from '@/consts';
import { getApiCanonicalUrl } from '@/components/localization/utils';
import {
  stripMdListDataForClient,
  stripMenuForClient,
} from '@/utils/client-doc-data';
import {
  writeSitemapSegment,
  type ContentSitemapEntry,
} from '@/utils/doc-sitemap-segments';
import { getContentLastModified } from '@/server/content-freshness';
import { useBreadcrumbLabels } from '@/hooks/use-breadcrumb-lables';
import { useAnchorEventListener } from '@/hooks/use-anchor-event-listener';
import JsonLd from '@/components/JsonLd';
import { buildSchema, SITE } from '@/schema';

const API_SDK_META: Record<
  string,
  {
    name: string;
    programmingLanguage: string;
    codeRepository: string;
    sameAs?: string[];
  }
> = {
  [ApiReferenceRouteEnum.Python]: {
    name: 'PyMilvus',
    programmingLanguage: 'Python',
    codeRepository: 'https://github.com/milvus-io/pymilvus',
    sameAs: ['https://pypi.org/project/pymilvus/'],
  },
  [ApiReferenceRouteEnum.Java]: {
    name: 'Milvus Java SDK',
    programmingLanguage: 'Java',
    codeRepository: 'https://github.com/milvus-io/milvus-sdk-java',
  },
  [ApiReferenceRouteEnum.Go]: {
    name: 'Milvus Go SDK',
    programmingLanguage: 'Go',
    codeRepository: 'https://github.com/milvus-io/milvus-sdk-go',
  },
  [ApiReferenceRouteEnum.Node]: {
    name: 'Milvus Node.js SDK',
    programmingLanguage: 'JavaScript / TypeScript',
    codeRepository: 'https://github.com/milvus-io/milvus-sdk-node',
  },
  [ApiReferenceRouteEnum.Csharp]: {
    name: 'Milvus C# SDK',
    programmingLanguage: 'C#',
    codeRepository: 'https://github.com/milvus-io/milvus-sdk-csharp',
  },
  [ApiReferenceRouteEnum.Cplus]: {
    name: 'Milvus C++ SDK',
    programmingLanguage: 'C++',
    codeRepository: 'https://github.com/milvus-io/milvus-sdk-cpp',
  },
  [ApiReferenceRouteEnum.Rust]: {
    name: 'Milvus Rust SDK',
    programmingLanguage: 'Rust',
    codeRepository: 'https://github.com/milvus-io/milvus-sdk-rust',
  },
};

interface ApiDetailPageProps {
  doc: string;
  currentId: string;
  menus: FinalMenuStructureType[];
  version: string;
  versions: string[];
  category: ApiReferenceRouteEnum;
  relativePath: string;
  codeList: string[];
  curCategoryContentData: AllMdVersionIdType[];
  headingContent: string;
  languageCategory: string;
  latestVersion: string;
  lastModified?: string | null;
  meta: {
    title: string;
    path: string[];
  };
}
export default function Template(props: ApiDetailPageProps) {
  const {
    doc,
    currentId,
    menus,
    version,
    category,
    versions,
    relativePath,
    codeList,
    curCategoryContentData,
    headingContent,
    languageCategory,
    latestVersion,
    lastModified,
    meta,
  } = props;

  const { t } = useTranslation('common');
  const { path: metaPath } = meta;

  // https://github.com/highlightjs/highlight.js/blob/main/SUPPORTED_LANGUAGES.md
  // Specify supported languages to fix Java doc code layout.

  useCopyCode(codeList);
  useAnchorEventListener();

  // Generate apiReferenceData.sourceUrl for final page's Edit Button.
  const apiReferenceData = useMemo(() => {
    const commonData = {
      slackPath: SLACK_INVITE_URL,
      discussPath: GITHUB_DISCUSSION_URL,
      reportPath: GITHUB_BUG_REPORT_URL,
    };
    switch (category) {
      case ApiReferenceRouteEnum.Csharp:
        const cSharpData = Object.assign(commonData, {
          editPath: `${GITHUB_EDIT_API_CSHARP_URL}${relativePath}`,
        });
        return cSharpData;
      case ApiReferenceRouteEnum.Go:
        const goData = Object.assign(commonData, {
          editPath: `${GITHUB_EDIT_API_GO_URL}${relativePath}`,
        });
        return goData;
      case ApiReferenceRouteEnum.Java:
        const javaData = Object.assign(commonData, {
          editPath: `${GITHUB_EDIT_API_JAVA_URL}${relativePath}`,
        });
        return javaData;
      case ApiReferenceRouteEnum.Node:
        const nodeData = Object.assign(commonData, {
          editPath: `${GITHUB_EDIT_API_NODE_URL}${relativePath}`,
        });
        return nodeData;
      case ApiReferenceRouteEnum.Python:
        const pyData = Object.assign(commonData, {
          editPath: `${GITHUB_EDIT_API_PYTHON_URL}${relativePath}`,
        });
        return pyData;
      case ApiReferenceRouteEnum.Cplus:
        const cppData = Object.assign(commonData, {
          editPath: `${GITHUB_EDIT_API_CPP_URL}${relativePath}`,
        });
        return cppData;
      case ApiReferenceRouteEnum.Rust:
        const rustData = Object.assign(commonData, {
          editPath: `${GITHUB_EDIT_API_RUST_URL}${relativePath}`,
        });
        return rustData;
      default:
        const restfulData = Object.assign(commonData, {
          editPath: `${GITHUB_EDIT_API_RESTFUL_URL}${relativePath}`,
        });
        return restfulData;
    }
  }, [category, relativePath, version]);

  const canonicalUrl = useMemo(() => {
    const latestVersionData = curCategoryContentData.find(
      v => v.version === latestVersion
    );
    return getApiCanonicalUrl({
      languageCategory,
      version,
      latestVersion,
      relativePath,
      latestVersionMds: latestVersionData?.mds,
    });
  }, [languageCategory, version, latestVersion, relativePath, curCategoryContentData]);

  const { pageTitle, absoluteUrl, pageDesc } = useMemo(() => {
    let suffix = '';
    switch (languageCategory) {
      case ApiReferenceRouteEnum.Csharp:
        suffix = `${ApiReferenceMetaInfoEnum.Csharp} sdk ${version}`;
        break;
      case ApiReferenceRouteEnum.Go:
        suffix = `${ApiReferenceMetaInfoEnum.Go} sdk ${version}`;
        break;
      case ApiReferenceRouteEnum.Java:
        suffix = `${ApiReferenceMetaInfoEnum.Java} sdk ${version}`;
        break;
      case ApiReferenceRouteEnum.Node:
        suffix = `${ApiReferenceMetaInfoEnum.Node} sdk ${version}`;
        break;
      case ApiReferenceRouteEnum.Python:
        suffix = `${ApiReferenceMetaInfoEnum.Python} sdk ${version}`;
        break;
      case ApiReferenceRouteEnum.Cplus:
        suffix = `${ApiReferenceMetaInfoEnum.Cplus} sdk ${version}`;
        break;
      case ApiReferenceRouteEnum.Rust:
        suffix = `${ApiReferenceMetaInfoEnum.Rust} sdk ${version}`;
        break;
      default:
        suffix = `${ApiReferenceMetaInfoEnum.Restful} sdk ${version}`;
        break;
    }

    const pageTitle = metaPath
      ? `${headingContent} - Milvus ${suffix}/${metaPath}`
      : `${headingContent} - Milvus ${suffix}`;
    const absoluteUrl = new URL(`/api-reference/${languageCategory}${relativePath}`, ABSOLUTE_BASE_URL).href;
    const pageDesc = metaPath
      ? `${headingContent} - Milvus Documentation ${suffix}/${metaPath}`
      : `${headingContent} - Milvus Documentation ${suffix}`;

    return {
      pageTitle,
      absoluteUrl,
      pageDesc,
    };
  }, [headingContent, metaPath, languageCategory, relativePath, version]);

  const activeLabels = useBreadcrumbLabels({
    currentId,
    menu: menus,
  });

  const ldSchemas = useMemo(() => {
    const breadcrumb = buildSchema('breadcrumb', [
      { name: 'Home', url: ABSOLUTE_BASE_URL },
      { name: 'Docs', url: `${ABSOLUTE_BASE_URL}/docs` },
      {
        name: 'API Reference',
        url: `${ABSOLUTE_BASE_URL}/api-reference/${languageCategory}/${version}/About.md`,
      },
      { name: headingContent, url: absoluteUrl },
    ]);
    if (absoluteUrl !== canonicalUrl) return [breadcrumb];
    const sdkMeta = API_SDK_META[languageCategory];
    const releaseEntity = {
      '@type': 'SoftwareApplication',
      '@id': `${SITE.softwareAppId}-${encodeURIComponent(version)}`,
      name: SITE.name,
      url: SITE.url,
      softwareVersion: version,
    };
    const aboutEntities = sdkMeta
      ? [
          releaseEntity,
          {
            '@type': 'SoftwareSourceCode',
            name: sdkMeta.name,
            programmingLanguage: sdkMeta.programmingLanguage,
            codeRepository: sdkMeta.codeRepository,
            ...(sdkMeta.sameAs ? { sameAs: sdkMeta.sameAs } : {}),
          },
        ]
      : releaseEntity;
    return [
      buildSchema('techArticle', {
        absoluteUrl: canonicalUrl,
        title: pageTitle,
        desc: pageDesc,
        modifiedTime: lastModified,
        inLanguage: 'en',
        keywords: sdkMeta
          ? ['Milvus', sdkMeta.name, sdkMeta.programmingLanguage, 'API Reference']
          : ['Milvus', 'API Reference'],
        about: aboutEntities,
      }),
      breadcrumb,
    ];
  }, [
    languageCategory,
    version,
    headingContent,
    absoluteUrl,
    canonicalUrl,
    pageTitle,
    pageDesc,
    lastModified,
  ]);

  return (
    <>
      <JsonLd schema={ldSchemas} />
      <DocLayout
      seo={{
        title: pageTitle,
        desc: pageDesc,
        url: absoluteUrl,
        canonicalUrl,
      }}
      version={version}
      latestVersion={latestVersion}
      left={
        <LeftNavSection
          tree={menus}
          className={classes.docMenu}
          version={version}
          versions={versions}
          type="api"
          homepageConf={{
            label: '< Docs',
            link: '/docs',
          }}
          currentMdId={currentId}
          latestVersion={latestVersion}
          mdListData={curCategoryContentData}
          category={category}
          apiRelativePath={relativePath}
          disableSearch={true}
        />
      }
      center={
        <section className={classes.docDetailContainer}>
          <div className={classes.contentSection}>
            <DocContent
              version={version}
              htmlContent={doc}
              mdId={currentId}
              commitPath={apiReferenceData.editPath}
              type="api"
              activeLabels={activeLabels}
              latestVersion={latestVersion}
              apiCategory={category}
            />
          </div>

          <div className={classes.asideSection}>
            <Aside
              apiReferenceData={apiReferenceData}
              category="api"
              classes={{
                root: classes.rightAnchorTreeWrapper,
              }}
              mdId={currentId}
            />
          </div>
        </section>
      }
      />
    </>
  );
}

export const getStaticPaths = () => {
  const apiData = generateApiReferenceVersionsInfo();

  const result = apiData
    .map(data => {
      const { language, versions } = data;
      const ApiDataOfCurLang = versions.map(version =>
        generateApiMenuAndContentDataOfSingleVersion({
          version,
          language,
        })
      );
      return {
        language,
        versions,
        data: ApiDataOfCurLang,
      };
    })
    // Restful paths have been moved to api-reference/restful/[version]/[...slug].tsx
    .filter(item => item.language !== ApiReferenceLanguageEnum.Restful);

  let routers: ApiFileDateInfoType[] = [];
  result.forEach(({ data }) => {
    data.forEach(v => {
      routers = routers.concat(v.contentList);
    });
  });

  // Only the latest version of each SDK is prerendered at build time; archived
  // versions are generated on demand via the blocking fallback and cached by the
  // running server, which keeps build time and memory low.
  const latestVersionByCategory = new Map<string, string>();
  apiData.forEach(({ category, latestVersion }) => {
    latestVersionByCategory.set(category, latestVersion);
  });

  // Latest-version md ids per category, in the same form getStaticProps passes
  // to getApiCanonicalUrl, so the sitemap can skip archived pages whose
  // canonical points to the latest version.
  const latestMdsByCategory = new Map<string, string[]>();
  routers.forEach(v => {
    const { category, version, relativePath } = v.frontMatter;
    if (latestVersionByCategory.get(category) !== version) return;
    const list = latestMdsByCategory.get(category) || [];
    list.push(formatApiRelativePath(relativePath));
    latestMdsByCategory.set(category, list);
  });

  /**
   * 1. /pymilvus/v2.4.x/DataImport/LocalBulkWriter/append_row.md
   * 2. /pymilvus/v2.4.x/append_rows.md
   */
  const corePaths: { params: { language: string; version: string; slug: string[] } }[] = [];
  const sitemapPages: ContentSitemapEntry[] = [];

  routers.forEach(v => {
    const {
      frontMatter: { id, parentIds, category, version },
    } = v;
    const slug = [...parentIds, id];
    const loc = `/api-reference/${category}/${version}/${slug.join('/')}`;
    const onDemand = latestVersionByCategory.get(category) !== version;

    if (!onDemand) {
      corePaths.push({ params: { language: category, version, slug } });
    } else {
      // Only self-canonical archived pages belong in the sitemap; pages that
      // also exist in the latest version canonicalize there instead.
      const canonicalUrl = getApiCanonicalUrl({
        languageCategory: category,
        version,
        latestVersion: latestVersionByCategory.get(category),
        relativePath: v.frontMatter.relativePath,
        latestVersionMds: latestMdsByCategory.get(category),
      });
      if (canonicalUrl !== new URL(loc, ABSOLUTE_BASE_URL).href) return;
    }
    sitemapPages.push({
      loc,
      lastmod: getContentLastModified(v.sourcePath, v.frontMatter),
      onDemand,
    });
  });

  writeSitemapSegment('api__sdk', sitemapPages);

  return {
    paths: corePaths,
    fallback: 'blocking',
  };
};

export const getStaticProps: GetStaticProps = async context => {
  const { version } = context.params;
  const languageCategory: ApiReferenceRouteEnum = context.params
    .language as ApiReferenceRouteEnum;

  const slug = context.params.slug as string[];
  const routeCategoryToLanguage: Record<
    ApiReferenceRouteEnum,
    ApiReferenceLanguageEnum
  > = {
    [ApiReferenceRouteEnum.Csharp]: ApiReferenceLanguageEnum.Csharp,
    [ApiReferenceRouteEnum.Cplus]: ApiReferenceLanguageEnum.Cplus,
    [ApiReferenceRouteEnum.Go]: ApiReferenceLanguageEnum.Go,
    [ApiReferenceRouteEnum.Java]: ApiReferenceLanguageEnum.Java,
    [ApiReferenceRouteEnum.Node]: ApiReferenceLanguageEnum.Node,
    [ApiReferenceRouteEnum.Python]: ApiReferenceLanguageEnum.Python,
    [ApiReferenceRouteEnum.Restful]: ApiReferenceLanguageEnum.Restful,
    [ApiReferenceRouteEnum.Rust]: ApiReferenceLanguageEnum.Rust,
  };

  const language = routeCategoryToLanguage[languageCategory];
  const apiData = generateApiReferenceVersionsInfo();
  const { versions, latestVersion } =
    apiData.find(v => v.language === language) || {};

  // Unknown route category, or an SDK whose docs directory is missing from
  // the current docs checkout: 404 instead of scanning a non-existent path.
  if (!language || !versions) {
    return { notFound: true };
  }

  // Load only the requested version's menu + a frontmatter-only content index,
  // then read the single matched file, so an on-demand render does not pull
  // every version's content into memory.
  const { menuData, contentList: contentData } =
    generateApiMenuAndContentDataOfSingleVersion({
      language,
      version: version as string,
      withContent: false,
    }) as any;

  // Under the blocking fallback getStaticProps runs for arbitrary params, so an
  // unknown version/slug must 404 instead of throwing during destructuring.
  if (!contentData) {
    return { notFound: true };
  }

  const matchedDoc = contentData.find(v => {
    const {
      frontMatter: { id, parentIds },
    } = v;
    const targetSlug = slug.join('/');
    const sourceSlug = [...parentIds, id].join('/');
    return targetSlug === sourceSlug;
  });

  if (!matchedDoc) {
    return { notFound: true };
  }

  const { frontMatter } = matchedDoc;
  const apiContent = generateSingleApiDocContent({
    language,
    relativePath: frontMatter.relativePath,
  });

  const { tree: doc, codeList } = markdownToHtml(apiContent || '', {
    showAnchor: true,
    betaTag: frontMatter.beta,
  });

  const headingRegex = /^#\s+(.*)$/m;
  const match = headingRegex.exec(apiContent);
  const firstHeading = match ? match[1] : null;

  const curCategoryContentDataOfAllVersion =
    generateApiMenuAndContentDataOfAllVersions({
      language: routeCategoryToLanguage[languageCategory],
      withContent: false,
    }).map(v => ({
      version: v.version,
      mds: v.contentList.map(c =>
        formatApiRelativePath(c.frontMatter.relativePath)
      ),
    }));

  const metaPathList = slug.slice();
  const metaTitle = metaPathList.pop();
  const metaPath = metaPathList.join('/');
  const lastModified = matchedDoc.sourcePath
    ? getContentLastModified(matchedDoc.sourcePath, frontMatter)
    : undefined;

  const currentApiMdId = formatApiRelativePath(frontMatter.relativePath);

  return {
    props: {
      doc,
      codeList,
      currentId: slug.join('-'),
      menus: stripMenuForClient(menuData),
      version: version,
      latestVersion,
      locale: 'en',
      category: languageCategory,
      versions: versions,
      relativePath: frontMatter.relativePath,
      curCategoryContentData: stripMdListDataForClient(
        curCategoryContentDataOfAllVersion,
        currentApiMdId
      ),
      headingContent: firstHeading || 'Milvus API Reference',
      languageCategory,
      lastModified: lastModified ?? null,
      meta: {
        title: metaTitle,
        path: metaPath,
      },
    },
  };
};
