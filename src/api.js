export const TOKEN_KEY = "authToken";
export const USER_KEY = "authUser";
const API_BASE = "https://portfolio-api-three-black.vercel.app/api/v1";

function parseResponse(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

export async function apiRequest(path, options = {}, requiresAuth = false) {
  const headers = new Headers(options.headers || {});
  if (options.body) headers.set("Content-Type", "application/json");

  if (requiresAuth) {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      window.location.replace("login.html");
      throw new Error("Tu sesion termino. Inicia sesion para continuar.");
    }
    headers.set("auth-token", token);
  }

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = parseResponse(await response.text());

  if (!response.ok) {
    if (requiresAuth && (response.status === 401 || response.status === 403)) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.location.replace("login.html");
    }
    throw new Error(data?.message || `La solicitud fallo (${response.status}).`);
  }

  return data;
}
