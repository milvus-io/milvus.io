import classes from './index.module.css';
import { BreadcrumbIcon } from '../icons';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import clsx from 'clsx';

type Crumb = { label: string; href?: string; disabled?: boolean };

export default function Breadcrumb({ list, className, lang = 'en' }: {
  list: Crumb[];
  lang?: string;
  className?: string;
}) {
  const { t } = useTranslation('home', { lng: lang });
  const home = { label: t('home'), href: lang === 'en' ? '/' : '/' + lang };
  return (
    <ul className={clsx(classes.breadcrumbWrapper, className)}>
      {[home, ...list].map(({ label, href, disabled }: Crumb, i) => {
        const last = i === list.length;
        const style = last && classes.lastItem;
        return (
          <li className={classes.breadcrumbItem} key={i}>
            {href && !disabled ? (
              <Link prefetch={false} href={href} className={clsx(classes.linkItem, style)}>{label}</Link>
            ) : (
              <p className={clsx(classes.textItem, style)}>{label}</p>
            )}
            {!last && <BreadcrumbIcon />}
          </li>
        );
      })}
    </ul>
  );
}
