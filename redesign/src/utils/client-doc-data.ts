import type { AllMdVersionIdType, FinalMenuStructureType } from '@/types/docs';

export type ClientMenuItem = Pick<FinalMenuStructureType, 'id' | 'label' | 'href' | 'externalLink'> & {
  children?: ClientMenuItem[];
};

// The nesting already encodes every ancestor. Only the active path is
// needed by the breadcrumb and the expanded navigation.
export function stripMenuForClient(menu: FinalMenuStructureType[]): ClientMenuItem[] {
  return menu.map(({ id, label, href, externalLink, children }) => ({
    id, label, href,
    ...(externalLink && { externalLink }),
    ...(children?.length && { children: stripMenuForClient(children) }),
  }));
}

export function menuPath(items: ClientMenuItem[], target: string): ClientMenuItem[] {
  for (const item of items) {
    if (item.id === target) return [item];
    if (!item.children) continue;
    const path = menuPath(item.children, target);
    if (path.length) return [item, ...path];
  }
  return [];
}

export const stripMdListDataForClient = (
  mdListData: AllMdVersionIdType[],
  currentMdId?: string
): AllMdVersionIdType[] => {
  if (!currentMdId || currentMdId === 'home') {
    return [];
  }

  return mdListData.map(({ version, mds }) => ({
    version,
    mds: mds.includes(currentMdId) ? [currentMdId] : [],
  }));
};
