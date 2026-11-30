import blogUtils from '@/utils/blog.utils';
import { LanguageEnum } from '@/types/localization';
import { markdownToHtml } from '@/utils/markdown';
import { ABSOLUTE_BASE_URL } from '@/consts';
import { getBlogArticlePath, getBlogSeo } from '@/server/blog-seo';

export const createBlogDetailProps = (lang: LanguageEnum) => {
  const getBlogDetailStaticPaths = () => {
    const paths = blogUtils.getRouter(lang);

    return {
      paths,
      fallback: false,
    };
  };

  const getBlogDetailStaticProps = async ({ params }) => {
    const { id } = params;

    // Validate against the lightweight English metadata index first so unknown
    // IDs on localized blocking routes 404 immediately without scanning or
    // caching any localized directory or article bodies.
    const enList = blogUtils.getListData(LanguageEnum.ENGLISH);
    const enMeta = enList.find(v => v.id === id) as
      | Record<string, any>
      | undefined;
    if (!enMeta) {
      return { notFound: true };
    }

    const langData =
      lang === LanguageEnum.ENGLISH
        ? undefined
        : blogUtils.getSingleData(lang, id);
    const sourceData =
      langData || blogUtils.getSingleData(LanguageEnum.ENGLISH, id);
    if (!sourceData) {
      return { notFound: true };
    }
    const seo = getBlogSeo(id);
    if (!seo) return { notFound: true };
    const url = ABSOLUTE_BASE_URL + getBlogArticlePath(lang, id);
    const isCanonicalTranslation = seo.alternateUrls.some(entry => entry.url === url);
    const canonicalUrl = isCanonicalTranslation ? url : seo.englishCanonical;
    const hreflangUrls = isCanonicalTranslation && seo.alternateUrls.length > 1 ? seo.alternateUrls : [];

    const { content, tags, metaData, ...rest } = sourceData;

    const {
      tree: newHtml,
      codeList = [],
      anchorList = [],
    } = markdownToHtml(content, {
      showAnchor: true,
      version: 'blog',
      useLatex: true,
    });

    const listData =
      lang === LanguageEnum.ENGLISH ? enList : blogUtils.getListData(lang);
    const moreBlogs = listData
      .filter(v => v.tags.some(tag => tags.includes(tag) && v.id !== id))
      .slice(0, 4);

    return {
      props: {
        blogId: id,
        locale: lang,
        newHtml,
        anchorList: anchorList.filter(
          item => item.label !== rest.title && item.type === 2
        ),
        codeList,
        moreBlogs: [
          ...moreBlogs,
          ...listData.filter(item => item.id !== id),
        ]
          .slice(0, 4)
          .map(({ id, title, cover, tags, desc }) => ({
            id,
            title,
            cover,
            tags,
            ...(desc !== undefined && { desc }),
          })),
        tags,
        ...rest,
        canonicalUrl,
        hreflangUrls,
      },
    };
  };

  return {
    getBlogDetailStaticPaths,
    getBlogDetailStaticProps,
  };
};
