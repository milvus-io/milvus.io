import { LanguageEnum } from '@/types/localization';
import { BlogDetail } from '@/components/localization/BlogDetail';
import { createBlogDetailProps } from '@/components/localization/CreateBlogDetailProps';
import { getAllLanguageSlugs } from '@/utils/localization';
import { getBlogSeo } from '@/server/blog-seo';
import {
  writeSitemapSegment,
  type ContentSitemapEntry,
} from '@/utils/doc-sitemap-segments';
import {
  getContentLastModified,
  readContentFrontMatter,
} from '@/server/content-freshness';

export default BlogDetail;

const VALID_LOCALIZED_BLOG_LANGS = new Set<string>(
  getAllLanguageSlugs().map(({ params }) => params.lang)
);

export const getStaticPaths = () => {
  if (process.env.NODE_ENV === 'production') {
    const { getBlogDetailStaticPaths } = createBlogDetailProps(
      LanguageEnum.ENGLISH
    );
    const { paths: idPaths } = getBlogDetailStaticPaths();

    const entries: ContentSitemapEntry[] = [];
    for (const { params: { id } } of idPaths) {
      const seo = getBlogSeo(id);
      for (const { lang: hreflang, url } of seo?.alternateUrls || []) {
        if (hreflang === 'en' || hreflang === 'x-default') continue;
        const loc = new URL(url).pathname;
        const lang = loc.split('/')[1];
        const localizedPath = `src/blogs/localization/blog/${lang}/${id}`;
        const localizedMeta = readContentFrontMatter(localizedPath);
        entries.push({
          loc,
          lastmod: getContentLastModified(localizedPath, localizedMeta),
          onDemand: true,
        });
      }
    }
    writeSitemapSegment('blog__localized', entries);
  }

  // Only English blogs (/blog/[id]) are prerendered at build time. Localized
  // blog routes are generated on demand via the blocking fallback and cached
  // by the running server, matching the docs and archived API-reference setup.
  return {
    paths: [],
    fallback: 'blocking' as const,
  };
};

export const getStaticProps = async ({ params }) => {
  const locale = params.lang as LanguageEnum;
  if (!VALID_LOCALIZED_BLOG_LANGS.has(locale)) {
    return { notFound: true };
  }
  const { getBlogDetailStaticProps } = createBlogDetailProps(locale);
  return getBlogDetailStaticProps({ params });
};
