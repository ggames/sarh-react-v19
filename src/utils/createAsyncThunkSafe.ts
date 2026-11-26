import { createAsyncThunk, type GetThunkAPI } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';
import { toast } from 'react-toastify';

/**
 * Wrapper around `createAsyncThunk` that normalizes error handling:
 *   - Catches any error (Axios or generic).
 *   - Shows a toast with a user‑friendly message.
 *   - Returns `rejectWithValue(message)` so reducers can handle it.
 *
 * Usage:
 *   export const loginUser = createAsyncThunkSafe(
 *     'auth/loginUser',
 *     async (credentials, { rejectWithValue }) => {
 *       const response = await publicClient.post('/auth/log-in', credentials);
 *       return response.data;
 *     }
 *   );
 */
export const createAsyncThunkSafe = <Returned, ThunkArg = void>(
  typePrefix: string,
  payloadCreator: (arg: ThunkArg, thunkAPI: GetThunkAPI<{ rejectValue: string }>) => Returned | Promise<Returned>
) =>
  createAsyncThunk<Returned, ThunkArg, { rejectValue: string }>(
    typePrefix,
    async (arg, thunkAPI) => {
      try {
        return await payloadCreator(arg, thunkAPI);
      } catch (error) {
        let message = 'Error inesperado';
        if (error instanceof AxiosError) {
          message =
            error.response?.data?.message ??
            error.message ??
            'Error de red al contactar el servidor';
        } else if (error instanceof Error) {
          message = error.message;
        }
        toast.error(message);
        return thunkAPI.rejectWithValue(message);
      }
    }
  );
