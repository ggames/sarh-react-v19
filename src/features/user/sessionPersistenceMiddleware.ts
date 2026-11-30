import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import {
  credentialsUpdated,
  loginSuccess,
  logout,
  updateAccessToken,
  updateUserData,
} from './authActions';
import { loginUser } from './authThunk';
import { loadUserSession } from './userThunk';
import { setTokens, clearTokens } from '../../utilities/tokenStorage';

type AuthSlice = { auth: { accessToken: string | null } };

export const sessionPersistenceMiddleware = createListenerMiddleware();

sessionPersistenceMiddleware.startListening({
  matcher: isAnyOf(loginSuccess, credentialsUpdated, updateAccessToken, loginUser.fulfilled),
  effect: (action, api) => {
    if (updateAccessToken.match(action)) {
      setTokens({ accessToken: action.payload });
      return;
    }
    if (loginSuccess.match(action) || credentialsUpdated.match(action)) {
      setTokens({ accessToken: action.payload.accessToken });
      return;
    }
    if (loginUser.fulfilled.match(action)) {
      setTokens({ accessToken: action.payload.accessToken });
      const username = action.payload.user ?? action.payload.username;
      if (username && !action.payload.mustChangePassword) {
        void api.dispatch(loadUserSession({ username }));
      }
    }
  },
});

sessionPersistenceMiddleware.startListening({
  actionCreator: updateUserData,
  effect: (_, api) => {
    const token = (api.getState() as AuthSlice).auth.accessToken;
    if (token) setTokens({ accessToken: token });
  },
});

sessionPersistenceMiddleware.startListening({
  actionCreator: logout,
  effect: () => clearTokens(),
});
