import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from "axios";
import {
  getToken,
  setTokens,
  clearTokens,
} from "../utilities/tokenStorage";
import { credentialsSchema, type Credentials } from "./authCredentials";

export { setTokens as setToken, clearTokens };

const BASE_URL = import.meta.env.VITE_API_URL;

if (!BASE_URL) {
  throw new Error("[SARH] VITE_API_URL no está definida. Revisá el archivo .env");
}

export type RefreshedCredentials = Credentials;

export interface ApiErrorInfo {
  status?: number;
  message: string;
}

export const normalizeApiError = (error: unknown): ApiErrorInfo => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined;
    return {
      status: error.response?.status,
      message: data?.message ?? error.message,
    };
  }
  if (error instanceof Error) return { message: error.message };
  return { message: "Error inesperado" };
};

const readCookie = (name: string): string | null => {
  if (typeof document === "undefined") return null;
  const entry = document.cookie
    .split("; ")
    .find((item) => item.startsWith(`${name}=`));
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : null;
};

const csrfClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

let csrfToken: string | null = null;
let csrfPromise: Promise<string | null> | null = null;

const ensureCsrfToken = (): Promise<string | null> => {
  if (csrfToken) return Promise.resolve(csrfToken);
  if (csrfPromise) return csrfPromise;

  csrfPromise = (async () => {
    try {
      const response = await csrfClient.get("/auth/csrf");
      csrfToken =
        response.headers["x-xsrf-token"] ??
        response.headers["X-XSRF-TOKEN"] ??
        null;
      return csrfToken;
    } catch {
      return null;
    } finally {
      csrfPromise = null;
    }
  })();

  return csrfPromise;
};

const applyCsrfHeader = (config: InternalAxiosRequestConfig) => {
  const token = csrfToken ?? readCookie("XSRF-TOKEN");
  if (token) config.headers["X-XSRF-TOKEN"] = token;
  return config;
};

export const publicClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

const refreshClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

refreshClient.interceptors.request.use(async (config) => {
  await ensureCsrfToken();
  return applyCsrfHeader(config);
});

const axiosWithAuth: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

publicClient.interceptors.request.use(applyCsrfHeader);

let refreshPromise: Promise<RefreshedCredentials> | null = null;

const postRefresh = async (retryOnCsrfError = true) => {
  try {
    return await refreshClient.post("/auth/refresh", {});
  } catch (error) {
    if (
      retryOnCsrfError &&
      axios.isAxiosError(error) &&
      error.response?.status === 403
    ) {
      csrfToken = null;
      return postRefresh(false);
    }
    throw error;
  }
};

export const refreshAccessToken = (): Promise<RefreshedCredentials> => {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const response = await postRefresh();

      const credentials = credentialsSchema.parse({
        accessToken: response.data?.accessToken ?? response.data?.token,
        user: response.data?.user ?? response.data?.username,
        roles: response.data?.roles,
        mustChangePassword: response.data?.mustChangePassword ?? false,
        status: response.data?.status,
      });

      setTokens({ accessToken: credentials.accessToken });

      axiosWithAuth.defaults.headers.common.Authorization = `Bearer ${credentials.accessToken}`;

      window.dispatchEvent(
        new CustomEvent("auth:refreshed", { detail: credentials })
      );

      return credentials;
    } catch (error) {
      clearTokens();
      delete axiosWithAuth.defaults.headers.common.Authorization;
      window.dispatchEvent(new CustomEvent("auth:logout"));
      throw error;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

axiosWithAuth.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const method = config.method?.toLowerCase();
    if (method && ["post", "put", "patch", "delete"].includes(method)) {
      await ensureCsrfToken();
    }
    applyCsrfHeader(config);
    const token = getToken();
    if (!config.headers) return config;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete config.headers.Authorization;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosWithAuth.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const { accessToken } = await refreshAccessToken();
      if (originalRequest.headers) {
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      }
      return axiosWithAuth(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  }
);

if (typeof window !== "undefined") {
  window.addEventListener("auth:logout", () => {
    csrfToken = null;
    clearTokens();
    delete axiosWithAuth.defaults.headers.common.Authorization;
  });
}

export default axiosWithAuth;
