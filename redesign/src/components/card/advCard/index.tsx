import { ArrowUpRight, Cloud } from 'lucide-react';
import { CLOUD_SIGNUP_LINK } from '@/consts';
import { useStore } from '@/hooks/use-store';
import type { LanguageEnum } from '@/types/localization';
import { localizeZillizUrl } from '@/utils/localize-zilliz-links';
import styles from './index.module.css';

type Props = {
  language?: LanguageEnum;
  className?: string;
  customAdvConfig?: {
    advTitle: string;
    advContent: string;
    advCtaLabel: string;
    advCtaLink: string;
  };
};

export default function CloudAdvertisementCard({ language, className, customAdvConfig }: Props) {
  const { state: { locale } } = useStore();
  const link = customAdvConfig?.advCtaLink || CLOUD_SIGNUP_LINK;
  return <a className={[styles.link, className].filter(Boolean).join(' ')}
    href={localizeZillizUrl(link, language || locale)}
    data-utm-campaign={customAdvConfig?.advCtaLink ? undefined : 'milvus_right_card'}>
    <Cloud size={16} aria-hidden="true" />
    {customAdvConfig?.advCtaLabel || 'Zilliz Cloud'}
    <ArrowUpRight size={14} aria-hidden="true" />
  </a>;
}
