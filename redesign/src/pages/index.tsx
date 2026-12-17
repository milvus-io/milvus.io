import { LanguageEnum } from '@/types/localization';
import { homeProps } from '../site/homeProps';
export { default } from '../site/Home';

export const getStaticProps = () => homeProps(LanguageEnum.ENGLISH);
