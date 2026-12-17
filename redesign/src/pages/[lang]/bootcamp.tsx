import { getAllLanguageSlugs } from '@/utils/localization';
import { Bootcamp } from '@/parts/tutorials/Bootcamp';
import { generateBootCampData } from '@/utils/bootcamp';

export default Bootcamp;

export function getStaticPaths() {
  return {
    paths: getAllLanguageSlugs(),
    fallback: false,
  };
}

export const getStaticProps = async ({ params }) => {
  const bootcampData = params.lang === 'zh'
    ? require('@/docs/bootcamp/site/zh-CN/bootcampHome/index.json')
    : generateBootCampData();
  return {
    props: {
      bootcampData,
      locale: params.lang,
    },
  };
};
