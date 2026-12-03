import {
  AllMdVersionIdType,
  ApiReferenceRouteEnum,
  FinalMenuStructureType,
} from '@/types/docs';

const isDev = process.env.NODE_ENV === 'development';

export const sortVersions = (a, b) => {
  if (a && b) {
    let [v1, s1, m1] = a.split('.');
    let [v2, s2, m2] = b.split('.');

    // s1 m1 will be 'x' and undefined when version is v0.x or v1.x
    s1 = Number.isNaN(Number(s1)) ? 0 : s1;
    m1 = Number.isNaN(Number(m1)) ? 0 : m1;
    s2 = Number.isNaN(Number(s2)) ? 0 : s2;
    m2 = Number.isNaN(Number(m2)) ? 0 : m2;

    const aValue = v1.split('')[1] * 10000 + s1 * 100 + m1 * 1;
    const bValue = v2.split('')[1] * 10000 + s2 * 100 + m2 * 1;

    if (aValue > bValue) {
      return -1;
    }
    if (aValue === bValue) {
      return 0;
    }
    if (aValue < bValue) {
      return 1;
    }
  }
};

export const findActiveMenuItem = (params: {
  mdId: string;
  menu: FinalMenuStructureType[];
  groupId?: string;
}) => {
  const { mdId, menu, groupId } = params;
  const activeNodeId = groupId || mdId;
  let expandedIds: string[] = [];

  const filterTarget = (list: FinalMenuStructureType[], activeId: string) => {
    list.forEach(item => {
      const { children = [] } = item;

      if (item.id === activeId) {
        expandedIds = item.parentIds || [];
      } else {
        filterTarget(children, activeId);
      }
    });
  };

  filterTarget(menu, activeNodeId);
  return expandedIds;
};

// convert vx.x.x/a/b/c to a-b-c
export const formatApiRelativePath = (path: string) => {
  return path.split('/').slice(2).join('-');
};

export const generateVersionSelectOptions = (params: {
  versions: string[];
  currentMdId: string;
  mdListData: AllMdVersionIdType[];
  latestVersion: string;
  type?: 'doc' | 'api';
  category?: ApiReferenceRouteEnum;
  apiRelativePath?: string;
  lang?: string;
  isLocaleSupportedForVersion?: (version: string) => boolean;
}) => {
  const {
    versions,
    currentMdId,
    mdListData,
    latestVersion,
    type = 'doc',
    category = ApiReferenceRouteEnum.Python,
    apiRelativePath,
    lang,
    isLocaleSupportedForVersion,
  } = params;

  const links: {
    label: string;
    href: string;
    fallbackToEnglish?: boolean;
  }[] = [];

  if (type === 'api') {
    let routeSuffix = '';
    let matchId = currentMdId;

    if (apiRelativePath) {
      const pathWithoutVersion = apiRelativePath
        .split('/')
        .slice(2)
        .join('/');
      routeSuffix = pathWithoutVersion.replace(/\.mdx$/, '.md');
      matchId = formatApiRelativePath(apiRelativePath);
    } else if (currentMdId.includes('::')) {
      routeSuffix = currentMdId.split('::').join('/').replace(/\.mdx$/, '.md');
      matchId = currentMdId.split('::').join('-');
    } else {
      routeSuffix = currentMdId.replaceAll('-', '/').replace(/\.mdx$/, '.md');
    }

    const normalizedMatchId = matchId.replace(/\.mdx$/, '.md');

    versions.forEach(version => {
      const curVersionMds =
        mdListData.find(v => v.version === version)?.mds || [];
      const isContainCurMd = curVersionMds.some(
        mdId =>
          mdId === matchId || mdId.replace(/\.mdx$/, '.md') === normalizedMatchId
      );
      const linkSuffix = isContainCurMd && routeSuffix ? routeSuffix : 'About.md';
      links.push({
        label: version,
        href: `/api-reference/${category}/${version}/${linkSuffix}`,
      });
    });
  } else {
    const linkSuffix = currentMdId === 'home' ? '' : currentMdId;
    const isNonEnglish = Boolean(lang && lang !== 'en');

    versions.forEach(version => {
      const keepLocale =
        isNonEnglish &&
        (isLocaleSupportedForVersion
          ? isLocaleSupportedForVersion(version)
          : true);
      const langSegment = keepLocale ? `/${lang}` : '';
      const fallbackToEnglish = isNonEnglish && !keepLocale;
      const versionBase =
        version === latestVersion
          ? `/docs${langSegment}`
          : `/docs${langSegment}/${version}`;

      if (currentMdId === 'home') {
        links.push({
          label: version,
          href: versionBase,
          ...(fallbackToEnglish ? { fallbackToEnglish: true } : {}),
        });
        return;
      }

      const curVersionMds =
        mdListData.find(v => v.version === version)?.mds || [];
      const isContainCurMd = curVersionMds.some(mdId => mdId === currentMdId);
      links.push({
        label: version,
        href: isContainCurMd ? `${versionBase}/${linkSuffix}` : versionBase,
        ...(fallbackToEnglish ? { fallbackToEnglish: true } : {}),
      });
    });
  }
  return links;
};

export const setCacheData = (params: {
  cache: Map<string, any>;
  key: string;
  data: any;
}) => {
  const { cache, key, data } = params;
  cache.set(key, data);
};

export const getCacheData = (params: {
  cache: Map<string, any>;
  key: string;
}) => {
  // only use cache in production
  if (isDev) {
    return null;
  }

  const { cache, key } = params;
  return cache.get(key);
};

export const formatQueryString = (hash: string) => {
  return hash.replace(/#/g, '');
};
