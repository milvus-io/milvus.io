import axios from 'axios';
import type { UseCaseType, FinalUserCaseType } from '@/types/useCase';
import { LanguageEnum } from '@/types/localization';
import blog from '@/utils/blog.utils';
import { localize } from '../i18n/routes';

async function fetchStories(): Promise<FinalUserCaseType[]> {
  const cms = process.env.NEXT_PUBLIC_CMS_BASE_URL;
  if (!cms) return [];
  try {
    const { data } = await axios.get(cms + '/milvus-use-cases', { timeout: 4500 });
    return data[0].use_case_list.map((story: UseCaseType) => ({
      ...story, logo: story.logo?.url || '',
    }));
  } catch {
    console.warn('CMS unavailable. Using published Milvus case studies.');
    return [];
  }
}

let stories: Promise<FinalUserCaseType[]>;

export async function fetchUseCases(locale = LanguageEnum.ENGLISH): Promise<FinalUserCaseType[]> {
  stories ??= fetchStories();
  const customers = await stories;
  if (customers.length) return customers;

  const posts = blog.getListData(LanguageEnum.ENGLISH)
    .filter(post => post.tags.some(tag => /^(use cases|scenarios)$/i.test(tag.trim())))
    .slice(0, 9);
  const localized = new Map(blog.getListData(locale).map(post => [post.id, post]));
  return posts.map(original => {
    const post = localized.get(original.id) || original;
    return {
      name: post.title.trim(), logo: post.cover,
      description: post.desc || '', link: 'https://milvus.io' + localize('/blog/' + encodeURIComponent(post.id), locale),
      cta_label: '',
    };
  });
}
