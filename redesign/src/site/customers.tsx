import meta from '../../public/images/customers/meta.svg';
import salesforce from '../../public/images/customers/salesforce.svg';
import reddit from '../../public/images/customers/reddit.svg';
import airtable from '../../public/images/customers/airtable.svg';
import bosch from '../../public/images/customers/bosch.svg';
import openevidence from '../../public/images/customers/openevidence.svg';
import minimax from '../../public/images/customers/minimax.svg';
import kling from '../../public/images/customers/kling-ai.svg';
import exa from '../../public/images/customers/exa.svg';
import read from '../../public/images/customers/read-ai.svg';
import lenovo from '../../public/images/customers/lenovo.svg';
import shopee from '../../public/images/customers/shopee.svg';
import trip from '../../public/images/customers/trip-com.svg';

const brands = {
  meta: ['Meta', meta, 108],
  salesforce: ['Salesforce', salesforce, 62],
  reddit: ['Reddit', reddit, 94],
  airtable: ['Airtable', airtable, 108],
  bosch: ['Bosch', bosch, 118],
  openevidence: ['OpenEvidence', openevidence, 126],
  minimax: ['MiniMax', minimax, 116],
  'kling-ai': ['Kling AI', kling, 110],
  exa: ['Exa', exa, 60],
  'read-ai': ['Read AI', read, 92],
  lenovo: ['Lenovo', lenovo, 108],
  shopee: ['Shopee', shopee, 100],
  'trip.com': ['Trip.com', trip, 96],
} as const;

type Brand = keyof typeof brands;
export const customerGrid: Brand[] = [
  'meta', 'salesforce', 'reddit', 'airtable', 'bosch', 'openevidence',
  'minimax', 'kling-ai', 'exa', 'read-ai', 'lenovo', 'shopee',
];

export const capabilities = [
  ['multi-vector-search', 'read-ai', 'exa'],
  ['scaleout', 'airtable', 'kling-ai'],
  ['replica', 'trip.com', 'minimax'],
] as const;

export function BrandLogo({ id }: { id: Brand }) {
  const [name, logo, width] = brands[id];
  return <img src={logo.src} alt={name} width={width} height="44"
    loading="lazy" decoding="async" fetchPriority="low" />;
}
