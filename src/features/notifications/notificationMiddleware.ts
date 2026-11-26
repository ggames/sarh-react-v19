import { createListenerMiddleware } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import { notifyError, notifySuccess } from './notificationActions';

export const notificationMiddleware = createListenerMiddleware();

notificationMiddleware.startListening({
  actionCreator: notifySuccess,
  effect: ({ payload }) => {
    toast.success(payload);
  },
});

notificationMiddleware.startListening({
  actionCreator: notifyError,
  effect: ({ payload }) => {
    toast.error(payload);
  },
});
