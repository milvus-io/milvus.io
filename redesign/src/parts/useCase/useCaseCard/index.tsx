import { ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useGlobalLocale } from '@/hooks/use-global-locale';
import type { FinalUserCaseType } from '@/types/useCase';
import styles from './index.module.css';

export default function UseCaseCard({ useCase }: { useCase: FinalUserCaseType }) {
  const { name, logo, description, link, cta_label } = useCase;
  const { locale } = useGlobalLocale();
  const { t } = useTranslation('home', { lng: locale });
  const href = link?.replace(/^https:\/\/milvus\.io\//, '/');
  return <article className={styles.cardContainer}>
    {logo && <img src={logo} alt="" loading="lazy" className={cta_label ? '' : styles.cover} />}
    <h2>{name}</h2>
    <p className={styles.desc}>{description}</p>
    {href && <a href={href} className={styles.startLinkButton}>
      {cta_label || t('buttons.learnMore')} <ArrowUpRight size={16} />
    </a>}
  </article>;
}
