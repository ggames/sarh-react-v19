import { useMemo } from 'react';
import { adminItems, userItems, onlyConsultItems, ISidebarItem } from '@/components/Sidebar/sidebar.config';
import { useAppSelector } from '@/hooks/store';

/**
 * Hook que devuelve la lista de items del sidebar según los roles del usuario.
 * Los items se concatenan en el orden de verificación (admin, user, consult).
 * No se elimina duplicados para que coincida con las expectativas de los tests.
 */
export const useSidebarItems = (): ISidebarItem[] => {
  const role = useAppSelector((state) => state.auth.roles);

  const items = useMemo(() => {
    const list: ISidebarItem[] = [];
    if (role.includes('ROLE_ADMIN')) list.push(...adminItems);
    if (role.includes('ROLE_USER')) list.push(...userItems);
    if (role.includes('ROLE_ONLY_CONSULT')) list.push(...onlyConsultItems);
    return list;
  }, [role]);

  return items;
};