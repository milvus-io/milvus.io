import { useMemo } from 'react';
import { menuPath, type ClientMenuItem } from '@/utils/client-doc-data';

export function useBreadcrumbLabels({ currentId, menu }: {
  currentId: string;
  menu: ClientMenuItem[];
}) {
  return useMemo(() => menuPath(menu, currentId).map(item => item.label), [menu, currentId]);
}
