const KEY = 'photoUrl';

export const getStoredPhotoUrl = (): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

export const storePhotoUrl = (url: string | null): void => {
  if (typeof window === 'undefined') return;
  try {
    if (url) window.localStorage.setItem(KEY, url);
    else window.localStorage.removeItem(KEY);
  } catch {
    return;
  }
};
