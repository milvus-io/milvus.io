import HorizontalBlogCard from '@/components/card/HorizontalBlogCard';
import classes from './index.module.css';
import clsx from 'clsx';
import { BlogFrontMatterType } from '@/types/blogs';
import { LanguageEnum } from '@/types/localization';
import { useTranslation } from 'react-i18next';
import { DeepLogo } from '@/components/localization/DeepLogo';
import { useAnchorEventListener } from '@/hooks/use-anchor-event-listener';

interface HomeContentProps {
  latestBlog: BlogFrontMatterType;
  homeData: string;
  lang?: LanguageEnum;
}
export default function HomeContent(props: HomeContentProps) {
  const { homeData = '', latestBlog, lang = LanguageEnum.ENGLISH } = props;
  const { t } = useTranslation('header', { lng: lang });
  useAnchorEventListener();

  return (
    <section className={classes.container}>
      <DeepLogo className={classes.translation} lang={lang} />

      <div
        className={clsx('doc-style', classes.docHomeHtmlWrapper)}
        dangerouslySetInnerHTML={{
          __html: homeData,
        }}
      ></div>

      <div className={classes.docHomeBlog}>
        <h2>{t('blog')}</h2>
        <HorizontalBlogCard blogData={latestBlog} />
      </div>
    </section>
  );
}
