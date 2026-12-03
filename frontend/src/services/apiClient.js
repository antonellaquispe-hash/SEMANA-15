import axios from "axios";

// Único lugar donde se configura la dirección base de la API.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000/api/";
const ACCESS_TOKEN_KEY = "storeAccessToken";
const REFRESH_TOKEN_KEY = "storeRefreshToken";

export const apiClient = axios.create({
  baseURL: API_BASE_URL.endsWith("/") ? API_BASE_URL : `${API_BASE_URL}/`,
  timeout: 8000,
  headers: { Accept: "application/json" },
});

export function setStoreTokens({ access, refresh }) {
  localStorage.setItem(ACCESS_TOKEN_KEY, access);
  localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
}

export function clearStoreSession() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(ACCESS_TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshInFlight;
apiClient.interceptors.response.use((response) => response, async (error) => {
  const request = error.config;
  const isAuthRequest = request?.url?.includes("auth/login/") || request?.url?.includes("auth/refresh/");
  if (error.response?.status !== 401 || !request || request._retried || isAuthRequest) {
    return Promise.reject(error);
  }

  request._retried = true;
  const refresh = localStorage.getItem(REFRESH_TOKEN_KEY);
  if (!refresh) {
    expireStoreSession();
    return Promise.reject(error);
  }

  try {
    refreshInFlight ??= apiClient.post("auth/refresh/", { refresh });
    const { data } = await refreshInFlight;
    localStorage.setItem(ACCESS_TOKEN_KEY, data.access);
    if (data.refresh) localStorage.setItem(REFRESH_TOKEN_KEY, data.refresh);
    request.headers.Authorization = `Bearer ${data.access}`;
    return apiClient(request);
  } catch (refreshError) {
    if (refreshError.response?.status === 401) expireStoreSession();
    return Promise.reject(refreshError);
  } finally {
    refreshInFlight = undefined;
  }
});

function expireStoreSession() {
  clearStoreSession();
  localStorage.removeItem("storeUser");
  window.dispatchEvent(new Event("store:session-expired"));
}

/**
 * Recorre todas las páginas de un endpoint paginado de Django REST Framework.
 * Devuelve siempre un array, tanto si la API pagina como si no.
 */
export async function fetchAll(path, params = {}, signal) {
  const items = [];
  let next = path;
  let requestParams = params;

  while (next) {
    const response = await apiClient.get(next, { params: requestParams, signal });
    const page = response.data;
    items.push(...(Array.isArray(page) ? page : page.results ?? []));
    if (Array.isArray(page)) break;
    // La URL "next" ya incluye los filtros; no hay que volver a enviarlos.
    next = page.next;
    requestParams = {};
  }
  return items;
}

export function describeError(error) {
  if (axios.isCancel(error) || error?.code === "ERR_CANCELED") return "";
  if (!error?.response) {
    return "No se pudo conectar con la API. Comprueba que Django esté activo y vuelve a intentarlo.";
  }

  const { status, data } = error.response;
  if (status === 401) return "Token inválido o ausente. Revisa la credencial de acceso.";
  if (status === 403) return "Tu usuario no tiene permiso para realizar esta operación.";
  if (status === 404) return "El recurso ya no existe o la dirección solicitada no es válida.";
  if (status >= 500) return "La API tuvo un problema interno. Inténtalo de nuevo.";

  const messages = data && typeof data === "object"
    ? Object.values(data).flatMap((value) => (Array.isArray(value) ? value : [value]))
    : [];
  return messages.find((value) => typeof value === "string") || "La API rechazó la solicitud.";
}
