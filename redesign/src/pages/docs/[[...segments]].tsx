import type { GetStaticProps } from 'next';
import { LanguageEnum } from '@/types/localization';
import { locales } from '../../i18n/routes';
import { hasDocRoute } from '@/utils/docs-canonical';
import { generateDocVersionInfo } from '@/utils/docs';
import { createDocDetailProps } from '@/components/localization/CreateDocDetailProps';
import { createDocHomeProps } from '@/components/localization/CreateDocHomeProps';
import { DocDetailPage } from '@/components/localization/DocDetail';
import { DocHomepage } from '@/components/localization/DocHome';

export default function Documentation(props) {
  return props.isHome ? <DocHomepage {...props} /> : <DocDetailPage {...props} />;
}

export function getStaticPaths() {
  if (process.env.NODE_ENV === 'development') return { paths: [], fallback: 'blocking' };
  const { restVersions } = generateDocVersionInfo();
  const paths: { params: { segments: string[] } }[] = [];
  for (const version of ['', ...restVersions]) {
    for (const lang of locales) {
      if (!hasDocRoute(lang, version)) continue;
      const prefix = [lang === 'en' ? '' : lang, version].filter(Boolean);
      paths.push({ params: { segments: prefix } });
      // The loader records canonical on-demand URLs for the sitemap as well.
      const { paths: articles } = createDocDetailProps(lang, version).getPageStaticPaths();
      for (const { params } of articles) {
        paths.push({ params: { segments: [...prefix, params.id] } });
      }
    }
  }
  return { paths, fallback: 'blocking' };
}

export const getStaticProps: GetStaticProps = async context => {
  const parts = [...((context.params?.segments as string[]) || [])];
  const lang = locales.find(code => code !== 'en' && code === parts[0]);
  if (lang) parts.shift();
  const locale = lang || LanguageEnum.ENGLISH;
  const { restVersions } = generateDocVersionInfo();
  const version = restVersions.includes(parts[0]) ? parts.shift() : '';
  if (!hasDocRoute(locale, version) || parts.length > 1) return { notFound: true };
  if (!parts.length) return createDocHomeProps(locale, version)();
  const [id] = parts;
  if (!id.endsWith('.md') || /[/\\]/.test(id)) return { notFound: true };
  const result = await createDocDetailProps(locale, version).getPageStaticProps({ ...context, params: { id } });
  const doc = 'props' in result && result.props.homeData;
  if (doc) {
    // Some imported notebooks omit their title or use H1 for every section.
    // Preserve the source anchor IDs and links while normalizing the outline.
    let found = false;
    doc.tree = doc.tree.replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi, (heading: string) => {
      if (found) return heading.replace(/^<h1/i, '<h2').replace(/<\/h1>$/i, '</h2>');
      found = true;
      return heading;
    });
    if (!found && doc.frontMatter.title) {
      const title = String(doc.frontMatter.title).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      doc.tree = '<h1>' + title + '</h1>' + doc.tree;
    }
  }
  return result;
};
