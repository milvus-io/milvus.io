import { localizeDocHomeCta } from '@/utils/localize-doc-home-cta';
import { LanguageEnum } from '@/types/localization';
import { generateApiMenuDataOfCurrentVersion } from '@/utils/apiReference';
import { generateAllBlogContentList } from '@/utils/blogs';
import {
  generateAllContentDataOfAllVersion,
  generateDocVersionInfo,
  generateHomePageDataOfSingleVersion,
  generateMenuDataOfCurrentVersion,
} from '@/utils/docs';
import { getDocSeo } from '@/server/doc-seo';
import {
  stripMdListDataForClient,
  stripMenuForClient,
} from '@/utils/client-doc-data';

export const createDocHomeProps = (lang: LanguageEnum, version = '') => {
  const getPageStaticProps = async () => {
    const { versions, latestVersion } = generateDocVersionInfo();
    const currentVersion = version || latestVersion;
    const seo = getDocSeo(lang, version, latestVersion);
    if (!seo) return { notFound: true as const };
    const { content: homeContent } = generateHomePageDataOfSingleVersion({
      version: currentVersion,
      lang,
    });
    const { frontMatter: latestBlogData } = generateAllBlogContentList()[0];
    const docMenu = generateMenuDataOfCurrentVersion({
      docVersion: currentVersion,
      lang,
    });
    const outerApiMenuItem = generateApiMenuDataOfCurrentVersion({
      docVersion: currentVersion,
    });
    const menu = [...docMenu, outerApiMenuItem];

    // used to detect has same page of current md
    const mdListData = generateAllContentDataOfAllVersion();

    return {
      props: {
        homeData: localizeDocHomeCta(homeContent, lang),
        isHome: true,
        version: currentVersion,
        latestVersion,
        lang,
        versions,
        blog: latestBlogData,
        menus: stripMenuForClient(menu),
        mdListData: stripMdListDataForClient(mdListData, 'home'),
        ...seo,
      },
    };
  };

  return getPageStaticProps;
};
