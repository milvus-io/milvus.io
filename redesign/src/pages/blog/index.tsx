import { LanguageEnum } from '@/types/localization';
import { blogIndexProps } from '../../components/localization/blogIndexProps';

export { BlogHome as default } from '../../components/localization/BlogHome';
export const getStaticProps = () => blogIndexProps(LanguageEnum.ENGLISH);
