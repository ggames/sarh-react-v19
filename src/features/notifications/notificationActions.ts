import { createAction } from '@reduxjs/toolkit';

export const notifySuccess = createAction<string>('notifications/success');
export const notifyError = createAction<string>('notifications/error');
