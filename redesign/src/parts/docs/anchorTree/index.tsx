import classes from './index.module.css';
import clsx from 'clsx';
import { ListTree } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { DocAnchorItemType } from '@/types/docs';
import { LanguageEnum } from '@/types/localization';

export default function AnchorTree(props: {
  list?: DocAnchorItemType[];
  activeAnchor: string;
  className?: string;
  lang?: LanguageEnum;
  hideTitle?: boolean;
}) {
  const {
    list = [],
    activeAnchor,
    className,
    lang = LanguageEnum.ENGLISH,
    hideTitle = false,
  } = props;
  const { t } = useTranslation('docs', { lng: lang });
  if (!list.length) return null;

  const title = t('anchors.title');
  const headingLevels = [...new Set(list.map(item => item.type))].sort();

  return (
    <nav className={clsx(classes.anchorsWrapper, className)} aria-label={title}>
      {!hideTitle && (
        <div className={classes.tocTitle}>
          <ListTree size={16} aria-hidden="true" />
          {title}
        </div>
      )}
      <ul className={classes.anchorsList}>
        {list.map(({ label, href, type }, index) => (
          <li
            key={`${href}-${index}`}
            style={{ paddingInlineStart: headingLevels.indexOf(type) * 11 }}
          >
            <a href={`#${href}`} aria-current={href === activeAnchor ? 'location' : undefined}>
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
