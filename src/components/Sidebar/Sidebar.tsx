// Refactorizado según hoja de ruta
import React, { useMemo } from 'react';
import { FaSignOutAlt } from 'react-icons/fa';
import SidebarItem from './SidebarItem';
import { Button } from '../ui/Button';
import logo from '@/assets/unl.png';
import { useSidebarItems } from '../../hooks/useSidebarItems';
import { useLogout } from '@/hooks/useLogout';

const Sidebar = () => {
  const items = useSidebarItems();
  const handleLogout = useLogout();

  // Eliminar duplicados manteniendo el orden
  const uniqueItems = useMemo(() => {
    const seen = new Set<string>();
    return items.filter((it) => {
      const key = it.path || it.name;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [items]);

  return (
    <aside className='p-2 w-64 shadow-md'>
      <div className="p-4 border-b border-gray-800">
        <div className="flex items-center justify-between">
          <img src={logo} alt="Logo" className="h-16 w-fit" />
        </div>
      </div>
      <nav className='mt-8'>
        {uniqueItems.map((item) => (
          <SidebarItem key={item.path || item.name} item={item} />
        ))}
      </nav>
      <div className="relative bottom-1 flex justify-center mb-4">
        <Button
          onClick={handleLogout}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 py-3 px-6 font-dm text-base font-medium text-white shadow-xl shadow-green-400/75 transition-transform duration-200 ease-in-out hover:scale-[1.02]"
        >
          <FaSignOutAlt />
          Salir
        </Button>
      </div>
    </aside>
  );
};


export default React.memo(Sidebar);
