import { ArrowRight } from 'lucide-react';
import { DEMO_EMBEDDING_LIST_SEARCH_URL, DEMO_STRUCTARRAY_SEARCH_URL, DEMO_FUNCTION_CHAIN_RERANK_URL } from '@/consts/externalLinks';
import pdf from '../../public/images/demos/pdf.svg';
import driving from '../../public/images/demos/driving.svg';
import products from '../../public/images/demos/products.svg';
import type { HomeCopy } from './homeCopy';
import css from './home.module.css';

const examples = [
  [DEMO_EMBEDDING_LIST_SEARCH_URL, pdf.src],
  [DEMO_STRUCTARRAY_SEARCH_URL, driving.src],
  [DEMO_FUNCTION_CHAIN_RERANK_URL, products.src],
] as const;

export default function Demos({ demos, demoLabel }: Pick<HomeCopy, 'demos' | 'demoLabel'>) {
  return <section className={css.demos} id="demos" aria-label={demoLabel}>
    {examples.map(([href, src], i) => {
      const [category, title, description, action] = demos[i];
      return <article key={href}>
        <div>
          <small>{category}</small>
          <h2>{title}</h2>
          <p>{description}</p>
          <a href={href} target="_blank" rel="noopener noreferrer" className={css.link}>
            {action}<ArrowRight size={18} />
          </a>
        </div>
        <img src={src} width="600" height="400" alt="" loading="lazy" decoding="async" />
      </article>;
    })}
  </section>;
}
