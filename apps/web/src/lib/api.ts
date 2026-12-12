const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

export type AuthUser = {
  id: string;
  email: string;
  displayName: string | null;
};

type ApiErrorBody = {
  message?: string | string[];
  error?: string;
};

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as ApiErrorBody;

    const message = Array.isArray(body.message)
      ? body.message.join(", ")
      : (body.message ?? body.error ?? "Request failed");

    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const authApi = {
  register(data: { email: string; password: string; displayName: string }) {
    return apiRequest<AuthUser>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  login(data: { email: string; password: string }) {
    return apiRequest<AuthUser>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  me() {
    return apiRequest<AuthUser>("/auth/me");
  },

  logout() {
    return apiRequest<void>("/auth/logout", {
      method: "POST",
    });
  },
};
