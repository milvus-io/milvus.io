import meta from '../../public/images/customers/meta.svg';
import salesforce from '../../public/images/customers/salesforce.svg';
import reddit from '../../public/images/customers/reddit.svg';
import airtable from '../../public/images/customers/airtable.svg';
import bosch from '../../public/images/customers/bosch.svg';
import openevidence from '../../public/images/customers/openevidence.svg';
import minimax from '../../public/images/customers/minimax.svg';
import meituan from '../../public/images/customers/meituan.svg';
import exa from '../../public/images/customers/exa.svg';
import plaud from '../../public/images/customers/plaud.svg';
import lenovo from '../../public/images/customers/lenovo.svg';
import shopee from '../../public/images/customers/shopee.svg';

export const customers = [
  { id: 'meta', name: 'Meta', logo: meta.src, width: 108 },
  { id: 'salesforce', name: 'Salesforce', logo: salesforce.src, width: 62 },
  { id: 'reddit', name: 'Reddit', logo: reddit.src, width: 94 },
  { id: 'airtable', name: 'Airtable', logo: airtable.src, width: 108, story: { width: 115, deployment: 'self' } },
  { id: 'bosch', name: 'Bosch', logo: bosch.src, width: 118, story: { width: 119, deployment: 'Milvus' } },
  { id: 'openevidence', name: 'OpenEvidence', logo: openevidence.src, width: 126 },
  { id: 'minimax', name: 'MiniMax', logo: minimax.src, width: 116, story: { width: 124, deployment: 'Zilliz Cloud' } },
  { id: 'meituan', name: 'Meituan', logo: meituan.src, width: 82, story: { width: 84, deployment: 'self' } },
  { id: 'exa', name: 'Exa', logo: exa.src, width: 60, story: { width: 67, deployment: 'Zilliz Cloud' } },
  { id: 'plaud', name: 'PLAUD', logo: plaud.src, width: 112, story: { width: 106, deployment: 'Zilliz Cloud' } },
  { id: 'lenovo', name: 'Lenovo', logo: lenovo.src, width: 108 },
  { id: 'shopee', name: 'Shopee', logo: shopee.src, width: 100 },
] as const;

export const stories = customers.filter(customer => 'story' in customer);
export type StoryId = typeof stories[number]['id'];
