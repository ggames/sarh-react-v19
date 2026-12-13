export const getApiBaseUrl = (): string => import.meta.env.VITE_API_URL ?? "";

export const assertSecureApiConfig = (): void => {
  if (!import.meta.env.PROD) return;

  const apiUrl = getApiBaseUrl().trim();
  if (!apiUrl) {
    throw new Error("[SARH] VITE_API_URL es obligatoria en producción");
  }

  // Una ruta relativa (p. ej. "/api") se resuelve contra el mismo origen donde
  // se sirve la aplicación y hereda su esquema, por lo que es segura cuando el
  // frontend se publica detrás de un reverse proxy. No debe romper el arranque.
  const isAbsolute = /^[a-z][a-z0-9+.-]*:\/\//i.test(apiUrl);
  
  if (!isAbsolute) {
    if (!apiUrl.startsWith("/")) {
      throw new Error(
        "[SARH] VITE_API_URL debe ser una URL absoluta HTTPS o una ruta relativa que comience con '/'"
      );
    }
    return;
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(apiUrl);
  } catch {
    throw new Error("[SARH] VITE_API_URL no es una URL válida");
  }

  if (parsedUrl.protocol !== "https:") {
    throw new Error("[SARH] VITE_API_URL debe ser HTTPS en producción");
  }
};
