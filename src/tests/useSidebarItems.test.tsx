import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useSidebarItems } from '@/hooks/useSidebarItems';
import * as store from '@/hooks/store';
import { adminItems, userItems, onlyConsultItems } from '@/components/Sidebar/sidebar.config';

vi.mock('@/hooks/store', () => ({
  useAppSelector: vi.fn(),
}));

describe('useSidebarItems', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns admin items for ROLE_ADMIN', () => {
    (store.useAppSelector as Mock).mockReturnValue(['ROLE_ADMIN']);
    const { result } = renderHook(() => useSidebarItems());
    expect(result.current).toEqual(adminItems);
  });

  it('returns user items for ROLE_USER', () => {
    (store.useAppSelector as Mock).mockReturnValue(['ROLE_USER']);
    const { result } = renderHook(() => useSidebarItems());
    expect(result.current).toEqual(userItems);
  });

  it('returns only consult items for ROLE_ONLY_CONSULT', () => {
    (store.useAppSelector as Mock).mockReturnValue(['ROLE_ONLY_CONSULT']);
    const { result } = renderHook(() => useSidebarItems());
    expect(result.current).toEqual(onlyConsultItems);
  });

  it('combines items for multiple roles', () => {
    (store.useAppSelector as Mock).mockReturnValue(['ROLE_ADMIN', 'ROLE_USER']);
    const { result } = renderHook(() => useSidebarItems());
    expect(result.current).toEqual([...adminItems, ...userItems]);
  });
});
