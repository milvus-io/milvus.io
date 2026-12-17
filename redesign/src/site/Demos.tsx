import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { LanguageEnum } from '@/types/localization';
import {
  DEMO_EMBEDDING_LIST_SEARCH_URL,
  DEMO_STRUCTARRAY_SEARCH_URL,
  DEMO_FUNCTION_CHAIN_RERANK_URL,
} from '@/consts/externalLinks';
import pdf from '../../public/images/demos/pdf.svg';
import driving from '../../public/images/demos/driving.svg';
import products from '../../public/images/demos/products.svg';
import { localize } from '../i18n/routes';
import type { DemoCopy } from './demoCopy';
import css from './demos.module.css';

const demos = [
  ['pdf', DEMO_EMBEDDING_LIST_SEARCH_URL, pdf.src],
  ['driving', DEMO_STRUCTARRAY_SEARCH_URL, driving.src],
  ['products', DEMO_FUNCTION_CHAIN_RERANK_URL, products.src],
] as const;

export default function Demos({ lang, copy }: { lang: LanguageEnum; copy: DemoCopy }) {
  return <section className={'mv-limit ' + css.section} id="demos" aria-labelledby="demos-title">
    <h2 id="demos-title">{copy.heading}</h2>
    <a className={css.more} href={localize('/milvus-demos', lang)}>
      {copy.more}<ArrowRight size={16} />
    </a>
    <div className={css.cards}>
      {demos.map(([scene, href, illustration]) => {
        const [title, description] = copy[scene];
        return <a key={scene} href={href}
          target="_blank" rel="noopener noreferrer">
          <div className={css.art}>
            <img src={illustration} width="380" height="172"
              alt="" loading="lazy" decoding="async" />
          </div>
          <div className={css.caption}>
            <h3>{title}<ArrowUpRight size={19} /></h3>
            <p>{description}</p>
          </div>
        </a>;
      })}
    </div>
  </section>;
}
