import { getAllLanguageSlugs } from '@/utils/localization';
import { homeProps } from '../../site/homeProps';
export { default } from '../../site/Home';

export const getStaticPaths = () => ({ paths: getAllLanguageSlugs(), fallback: false });
export const getStaticProps = ({ params }) => homeProps(params.lang);
