import DocsSearch from '@/components/search/DocsSearch';
import ExpansionTreeView from '@/components/treeView/ExpansionTreeView';
import VersionSelector from '@/components/versionSelector';
import { LanguageEnum } from '@/types/localization';
import {
  AllMdVersionIdType,
  ApiReferenceLabelEnum,
  ApiReferenceRouteEnum,
  FinalMenuStructureType,
} from '@/types/docs';
import clsx from 'clsx';
import { useRouter } from 'next/router';
import type { SdkLink } from '@/server/sdkLinks';
import { BookOpen, CodeXml, ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import classes from './index.module.css';

interface LeftNavSectionProps {
  tree: FinalMenuStructureType[];
  className?: string;
  version: string;
  latestVersion: string;
  versions?: string[];
  lang?: LanguageEnum;
  type: 'doc' | 'api';
  currentMdId: string;
  homepageConf: {
    label: string;
    link: string;
  };
  groupId?: string;
  mdListData: AllMdVersionIdType[];
  category?: ApiReferenceRouteEnum;
  apiRelativePath?: string;
  disableSearch?: boolean;
  sdkLinks?: SdkLink[];
}

const apiLabels = {
  [ApiReferenceRouteEnum.Restful]: ApiReferenceLabelEnum.Restful,
  [ApiReferenceRouteEnum.Csharp]: ApiReferenceLabelEnum.Csharp,
  [ApiReferenceRouteEnum.Go]: ApiReferenceLabelEnum.Go,
  [ApiReferenceRouteEnum.Java]: ApiReferenceLabelEnum.Java,
  [ApiReferenceRouteEnum.Node]: ApiReferenceLabelEnum.Node,
  [ApiReferenceRouteEnum.Python]: ApiReferenceLabelEnum.Python,
  [ApiReferenceRouteEnum.Cplus]: ApiReferenceLabelEnum.Cplus,
  [ApiReferenceRouteEnum.Rust]: ApiReferenceLabelEnum.Rust,
};

export default function LeftNavSection(props: LeftNavSectionProps) {
  const {
    tree,
    className: customClassName,
    version,
    versions = [],
    latestVersion,
    type,
    homepageConf,
    currentMdId,
    groupId = '',
    mdListData,
    category,
    apiRelativePath,
    disableSearch = false,
    lang,
  } = props;
  const { t } = useTranslation('docs', { lng: lang || LanguageEnum.ENGLISH });
  const { sdkLinks = [] } = props;
  const router = useRouter();
  const SectionIcon = type === 'doc' ? BookOpen : CodeXml;
  const title = category ? apiLabels[category] : t('title');

  return (
    <div className={clsx(classes.menuContainer, customClassName)}>
      <div className={classes.sectionTitle}>
        <span className={classes.sectionIcon}>
          <SectionIcon size={16} aria-hidden="true" />
        </span>
        {type === 'api' && sdkLinks.length > 1 ? (
          <label className={classes.sdkPicker}>
            <select aria-label="API language" value={category} onChange={event => {
              const link = sdkLinks.find(item => item.category === event.target.value);
              if (link && link.category !== category) void router.push(link.href);
            }}>
              {sdkLinks.map(item => (
                <option value={item.category} key={item.category}>
                  {apiLabels[item.category]}{item.version !== version ? ' · ' + item.version : ''}
                  {item.category !== category && item.overview ? ' · Overview' : ''}
                </option>
              ))}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </label>
        ) : <span>{title}</span>}
      </div>
      {!disableSearch && <DocsSearch version={version} locale={lang} />}
      <VersionSelector
        versions={versions}
        curVersion={version}
        homepageConf={homepageConf}
        type={type}
        latestVersion={latestVersion}
        currentMdId={currentMdId}
        mdListData={mdListData}
        category={category}
        apiRelativePath={apiRelativePath}
        lang={lang}
      />

      <ExpansionTreeView
        itemList={tree}
        classes={{
          tree: classes.tree,
        }}
        lang={lang}
        homepageConf={homepageConf}
        showHomeButton
        currentMdId={currentMdId}
        groupId={groupId}
        version={version}
        latestVersion={latestVersion}
        type={type}
        category={category}
      />
    </div>
  );
}
