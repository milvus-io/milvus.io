import { useEffect, useState, useRef, useMemo } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { ChevronRight, ExternalLink } from 'lucide-react';
import { ApiReferenceRouteEnum } from '@/types/docs';
import { menuPath, type ClientMenuItem } from '@/utils/client-doc-data';
import { LanguageEnum } from '@/types/localization';
import { getLinkPrefix } from '@/components/treeView/utils';
import styles from './ExpansionTreeView.module.css';

const SCROLL_TOP = '@@scroll|menu';

interface ExpansionTreeViewPropsType {
  itemList: ClientMenuItem[];
  homepageConf: {
    label: string;
    link: string;
  };
  currentMdId: string;
  latestVersion: string;
  type: 'doc' | 'api';
  version: string;
  lang?: LanguageEnum;
  groupId?: string;
  classes?: {
    tree?: string;
    item?: string;
    link?: string;
  };
  showHomeButton?: boolean;
  collapseIcon?: React.ReactNode;
  expandIcon?: React.ReactNode;
  category?: ApiReferenceRouteEnum;
}

export default function ExpansionTreeView(props: ExpansionTreeViewPropsType) {
  const {
    itemList,
    currentMdId,
    latestVersion,
    type,
    version,
    groupId = '',
    classes: customClasses = {},
    lang,
    category,
  } = props;
  const treeView = useRef<HTMLUListElement>(null);
  const linkPrefix = getLinkPrefix({ type, lang, category });
  const versionSuffix = type === 'doc' && version === latestVersion ? '' : `/${version}`;

  const selectedId = groupId || currentMdId;
  const ancestors = useMemo(() =>
    menuPath(itemList, selectedId).slice(0, -1).map(item => item.id), [itemList, selectedId]);
  const [expandedIds, setExpandedIds] = useState(ancestors);
  useEffect(() => setExpandedIds(ancestors), [ancestors]);

  useEffect(() => {
    const tree = treeView.current;
    if (tree) tree.scrollTop = Number(window.sessionStorage.getItem(SCROLL_TOP) || 0);
  }, []);

  const handleMenuLink = () => {
    const tree = treeView.current;
    if (tree) window.sessionStorage.setItem(SCROLL_TOP, String(tree.scrollTop));
  };

  const renderItem = (item: ClientMenuItem, depth: number) => {
    const { id, label, href, children, externalLink } = item;
    const isExpanded = expandedIds.includes(id);
    const isSelected = selectedId === id;
    const itemClassName = clsx(styles.row, isSelected && styles.selected);
    const finalHref = externalLink || (href?.includes('api-reference')
      ? href
      : href ? `${linkPrefix}${versionSuffix}/${href}` : '');

    if (children?.length) {
      return (
        <li key={id} className={customClasses.item}>
          <button
            type="button"
            className={clsx(itemClassName, styles.branch)}
            aria-expanded={isExpanded}
            onClick={() => setExpandedIds(openIds => isExpanded
              ? openIds.slice(0, depth)
              : [...openIds.slice(0, depth), id])}
          >
            <span>{label}</span>
            <ChevronRight size={14} className={styles.chevron} aria-hidden="true" />
          </button>
          {isExpanded && <ul className={styles.children}>{children.map(child => renderItem(child, depth + 1))}</ul>}
        </li>
      );
    }

    return (
      <li key={`${id}-${href}`} className={customClasses.item}>
        {finalHref ? (
          <Link
            prefetch={false}
            href={finalHref}
            className={clsx('mv3-item-link', itemClassName, customClasses.link)}
            aria-current={isSelected ? 'page' : undefined}
            onClick={handleMenuLink}
          >
            <span>{label}</span>
            {externalLink && <ExternalLink size={13} aria-hidden="true" />}
          </Link>
        ) : (
          <span className={itemClassName}>{label}</span>
        )}
      </li>
    );
  };

  return (
    <ul ref={treeView} className={clsx(styles.tree, customClasses.tree)}>
      {itemList.map(item => renderItem(item, 0))}
    </ul>
  );
}
