import { getAllLanguageSlugs } from '@/utils/localization';
import { blogIndexProps } from '../../../components/localization/blogIndexProps';

export { BlogHome as default } from '../../../components/localization/BlogHome';
export const getStaticPaths = () => ({ paths: getAllLanguageSlugs(), fallback: false });
export const getStaticProps = ({ params }) => blogIndexProps(params.lang);
