import { LocalizedAnchor } from '@/components/localizedLinks';
import { CLOUD_SIGNUP_LINK } from '@/consts/links';
import type { LanguageEnum } from '@/types/localization';
import css from './cloudTrial.module.css';

// The query speedup refers to Cardinal vs. Milvus OSS.
// https://zilliz.com/blog/migrate-self-managed-milvus-to-zilliz-cloud
const labels: Record<LanguageEnum, [label: string, speed: string]> = {
  en: ["Free Cloud Trial", "Up to *10×* faster queries"],
  zh: ["免费试用云服务", "查询速度最高达 *10 倍*"],
  'zh-hant': ["免費試用雲服務", "查詢速度最高達 *10 倍*"],
  ja: ["クラウドを無料体験", "クエリが最大 *10 倍* 高速に"],
  ko: ["클라우드 무료 체험", "쿼리 속도 최대 *10배*"],
  de: ["Cloud kostenlos testen", "Abfragen bis zu *10×* schneller"],
  es: ["Prueba la nube gratis", "Consultas hasta *10×* más rápidas"],
  fr: ["Essai cloud gratuit", "Requêtes jusqu’à *10×* plus rapides"],
  it: ["Prova il cloud gratis", "Query fino a *10×* più veloci"],
  pt: ["Teste a nuvem grátis", "Consultas até *10×* mais rápidas"],
  ru: ["Облако бесплатно", "Запросы до *10 раз* быстрее"],
  id: ["Coba cloud gratis", "Kueri hingga *10×* lebih cepat"],
  ar: ["جرّب السحابة مجانًا", "استعلامات أسرع بما يصل إلى *10 أضعاف*"],
};

type Placement = 'hero' | 'header' | 'menu';

export default function CloudTrial({ lang, placement }: { lang: LanguageEnum; placement: Placement }) {
  const [label, speed] = labels[lang];
  const [before, multiplier, after] = speed.split('*');
  const hero = placement === 'hero';
  const id = placement + '-trial-speed';
  return <div className={css[placement]}>
    <LocalizedAnchor className={css.button} href={CLOUD_SIGNUP_LINK} target="_blank" rel="noopener"
      aria-describedby={id} data-utm-campaign={hero ? 'milvus_homepage_center' : 'milvus_nav_right'}
      data-utm-content={hero ? 'homepage' : undefined}>{label}</LocalizedAnchor>
    <span id={id} className={css.speed} data-nosnippet="">
      {before}<strong>{multiplier}</strong>{after}
    </span>
  </div>;
}
