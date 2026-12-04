// Central API Client with Automatic Bearer Token Injection
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export async function apiClient(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
  
  const token = localStorage.getItem("techflex_token");
  
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const config = {
    ...options,
    headers,
  };

  if (config.body && typeof config.body === "object" && !(config.body instanceof FormData)) {
    config.body = JSON.stringify(config.body);
  }

  try {
    const response = await fetch(url, config);
    const result = await response.json().catch(() => null);

    if (!response.ok) {
      if (response.status === 401 && !endpoint.includes("/auth/login") && !endpoint.includes("/auth/forgot-password")) {
        window.dispatchEvent(new CustomEvent("techflex:unauthorized", { detail: { endpoint, status: 401 } }));
      }
      const errorMsg = result?.message || `HTTP ${response.status}: Request failed`;
      throw new Error(errorMsg);
    }

    return result;
  } catch (error) {
    console.warn(`[API Client] ${config.method || "GET"} ${url} failed:`, error.message);
    throw error;
  }
}

export default apiClient;

