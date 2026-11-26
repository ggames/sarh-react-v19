import { beforeEach, describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import {
  notifyError,
  notifySuccess,
} from '@/features/notifications/notificationActions';
import { notificationMiddleware } from '@/features/notifications/notificationMiddleware';

const store = configureStore({
  reducer: { value: (state = 0) => state },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(notificationMiddleware.middleware),
});

describe('notificationMiddleware', () => {
  beforeEach(() => {
    vi.mocked(toast.success).mockClear();
    vi.mocked(toast.error).mockClear();
  });

  it('traduce notifySuccess a toast.success', () => {
    store.dispatch(notifySuccess('Listo'));

    expect(toast.success).toHaveBeenCalledWith('Listo');
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('traduce notifyError a toast.error', () => {
    store.dispatch(notifyError('Falló'));

    expect(toast.error).toHaveBeenCalledWith('Falló');
    expect(toast.success).not.toHaveBeenCalled();
  });
});
