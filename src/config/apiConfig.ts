export const getApiBaseUrl = (): string => import.meta.env.VITE_API_URL ?? "";

export const assertSecureApiConfig = (): void => {
  if (!import.meta.env.PROD) return;

  const apiUrl = getApiBaseUrl();
  if (!apiUrl) {
    throw new Error("[SARH] VITE_API_URL es obligatoria en producción");
  }

  if (new URL(apiUrl).protocol !== "https:") {
    throw new Error("[SARH] VITE_API_URL debe ser HTTPS en producción");
  }
};
