let accessToken: string | null = null;

const LEGACY_KEYS = [
  "accessToken",
  "token",
  "refreshToken",
  "refresh_token",
  "accessTokenEnc",
  "refreshTokenEnc",
  "user",
  "roles",
];

const purgeLegacyStorage = (): void => {
  if (typeof window === "undefined") return;
  LEGACY_KEYS.forEach((key) => {
    window.localStorage.removeItem(key);
    window.sessionStorage.removeItem(key);
  });
  if (typeof document !== "undefined") {
    document.cookie = "user=; Max-Age=0; path=/";
    document.cookie = "roles=; Max-Age=0; path=/";
  }
};

purgeLegacyStorage();

export const getAccessToken = (): string | null => accessToken;
export const getToken = getAccessToken;
export const getRefreshToken = (): null => null;

export const setAccessToken = (token: string): void => {
  accessToken = token;
};

export const setTokens = ({ accessToken: token }: TokenPayload): void => {
  accessToken = token ?? null;
  purgeLegacyStorage();
};

export const clearTokens = (): void => {
  accessToken = null;
  purgeLegacyStorage();
};

export interface TokenPayload {
  accessToken: string;
  refreshToken?: string;
  user?: string;
  roles?: string[];
}

export const getUser = (): null => null;
export const getStoredRoles = (): string[] => [];
export const storeAccessTokenEnc = (token: string): void => {
  accessToken = token;
};
