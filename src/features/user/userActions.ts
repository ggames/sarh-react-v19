import { createAction } from '@reduxjs/toolkit';

export const setUserData = createAction<unknown>('users/setUserData');
export const setUserPhoto = createAction<string | null>('users/setUserPhoto');
