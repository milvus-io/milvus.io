import {
  BASE_DOC_DIR,
  generateDocVersionInfo,
  generateAllContentDataOfSingleVersion,
  generateSingleDocContent,
  generateMenuDataOfCurrentVersion,
  generateAllContentDataOfAllVersion,
  getDocHomeFile,
} from '@/utils/docs';
import { GetStaticProps } from 'next';
import { generateApiMenuDataOfCurrentVersion } from '@/utils/apiReference';
import { LanguageEnum } from '@/types/localization';
import { DocDetailPage } from '@/components/localization/DocDetail';
import { getDocCanonical, getDocSeo } from '@/server/doc-seo';
import { getDocPath } from '@/utils/docs-canonical';
import {
  stripMdListDataForClient,
  stripMenuForClient,
} from '@/utils/client-doc-data';
import { writeSitemapSegment } from '@/utils/doc-sitemap-segments';
import {
  getContentLastModified,
  readContentFrontMatter,
} from '@/server/content-freshness';
import { join } from 'path';

export default DocDetailPage;

export const createDocDetailProps = (lang: LanguageEnum, version = '') => {
  const getPageStaticPaths = () => {
    const { latestVersion } = generateDocVersionInfo();
    const currentVersion = version || latestVersion;
    const content = generateAllContentDataOfSingleVersion({
      version: currentVersion,
      lang,
    });
    const seenIds = new Set<string>();
    const docs = content.filter(({ frontMatter: { id } }) => {
      // Match generateSingleDocContent, which renders the first source for an ID.
      if (seenIds.has(id)) return false;
      seenIds.add(id);
      return true;
    });

    const paths = docs.map(v => ({
      params: { id: v.frontMatter.id },
    }));

    // Only the English latest version is prerendered at build time. Every other
    // language/version is generated on demand via the blocking fallback and then
    // cached by the running server, which keeps build time and memory low.
    const isCorePrerender = lang === LanguageEnum.ENGLISH && version === '';

    if (process.env.NODE_ENV === 'production') {
      const homeUrl = getDocPath(lang, version);
      const homeFile = getDocHomeFile(lang, currentVersion);
      const entries = [];
      if (homeUrl === getDocCanonical(lang, currentVersion, latestVersion)) {
        entries.push({
          loc: homeUrl,
          lastmod: getContentLastModified(homeFile, readContentFrontMatter(homeFile)),
        });
      }
      for (const { editPath, frontMatter } of docs) {
        const id = frontMatter.id;
        const loc = getDocPath(lang, version, id);
        if (loc !== getDocCanonical(lang, currentVersion, latestVersion, id)) continue;
        entries.push({
          loc,
          lastmod: getContentLastModified(join(BASE_DOC_DIR, 'localization', editPath), frontMatter),
          onDemand: !isCorePrerender,
        });
      }
      writeSitemapSegment(`docs__${lang}__${version || 'latest'}`, entries);
    }

    return {
      paths: isCorePrerender ? paths : [],
      fallback: 'blocking' as const,
    };
  };

  const getPageStaticProps: GetStaticProps = async context => {
    const { params } = context;

    const id = params.id as string;
    const { versions, latestVersion } = generateDocVersionInfo();
    const currentVersion = version || latestVersion;

    // Load only the requested doc instead of the whole version's content, so an
    // on-demand render keeps runtime memory bounded.
    const matchedDoc = generateSingleDocContent({
      version: currentVersion,
      lang,
      id,
    });

    // Under the blocking fallback getStaticProps runs for arbitrary ids, so an
    // unknown id must 404 instead of throwing during destructuring.
    if (!matchedDoc) {
      return { notFound: true };
    }
    const seo = getDocSeo(lang, version, latestVersion, id);
    if (!seo) return { notFound: true };

    const {
      content: docDetailContent,
      frontMatter,
      editPath,
      propsInfo,
    } = matchedDoc;

    const docMenu = generateMenuDataOfCurrentVersion({
      docVersion: currentVersion,
      lang,
    });

    // used to detect has same page of current md
    const mdListData = generateAllContentDataOfAllVersion();

    // xxx.md of latest version
    const outerApiMenuItem = generateApiMenuDataOfCurrentVersion({
      docVersion: currentVersion,
    });
    const menu = [...docMenu, outerApiMenuItem];
    const { codeList, anchorList } = propsInfo;
    const headingContent = anchorList?.[0]?.label;
    const lastModified = getContentLastModified(
      join(BASE_DOC_DIR, 'localization', editPath),
      frontMatter
    );

    return {
      props: {
        homeData: {
          tree: docDetailContent,
          codeList,
          headingContent,
          anchorList,
          summary: frontMatter.summary || '',
          editPath,
          frontMatter: JSON.parse(JSON.stringify(frontMatter)),
        },
        lastModified: lastModified ?? null,
        blog: null,
        version: currentVersion,
        latestVersion,
        lang,
        versions,
        menus: stripMenuForClient(menu),
        id,
        mdListData: stripMdListDataForClient(mdListData, id),
        ...seo,
      },
    };
  };

  return { getPageStaticPaths, getPageStaticProps };
};
