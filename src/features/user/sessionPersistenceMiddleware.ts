import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import {
  credentialsUpdated,
  loginSuccess,
  logout,
  updateAccessToken,
  updateUserData,
} from './authActions';
import { setUserPhoto } from './userActions';
import { loginUser } from './authThunk';
import { setTokens, clearTokens } from '../../utilities/tokenStorage';
import { storePhotoUrl } from '../../utilities/photoStorage';

type AuthSlice = { auth: { accessToken: string | null } };

export const sessionPersistenceMiddleware = createListenerMiddleware();

sessionPersistenceMiddleware.startListening({
  matcher: isAnyOf(loginSuccess, credentialsUpdated, updateAccessToken, loginUser.fulfilled),
  effect: (action) => {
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

sessionPersistenceMiddleware.startListening({
  actionCreator: setUserPhoto,
  effect: (action) => storePhotoUrl(action.payload),
});
