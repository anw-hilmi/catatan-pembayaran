import { STORAGE_KEYS } from "../constants/schoolConfig";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
let refreshRequest = null;

export const getAuthSession = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AUTH);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setAuthSession = (session) => {
  if (!session) {
    localStorage.removeItem(STORAGE_KEYS.AUTH);
    return;
  }
  localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(session));
};

function expireAuthSession() {
  setAuthSession(null);
  window.dispatchEvent(new Event("auth:session-expired"));
}

async function performRefreshAccessToken() {
  const session = getAuthSession();
  if (!session?.refreshToken) return null;

  const res = await fetch(`${BASE_URL}/auth/refresh`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken: session.refreshToken }),
  });

  if (res.status === 401) {
    const currentSession = getAuthSession();
    if (currentSession?.refreshToken !== session.refreshToken) {
      return currentSession?.accessToken || null;
    }
    expireAuthSession();
    return null;
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || "Sesi login tidak dapat diperbarui");
  }

  if (!json.data?.accessToken || !json.data?.refreshToken) {
    throw new Error("Respons pembaruan sesi tidak valid");
  }

  const currentSession = getAuthSession();
  if (currentSession?.refreshToken !== session.refreshToken) {
    return currentSession?.accessToken || null;
  }

  const updatedSession = {
    ...session,
    accessToken: json.data.accessToken,
    refreshToken: json.data.refreshToken,
  };
  setAuthSession(updatedSession);
  window.dispatchEvent(
    new CustomEvent("auth:session-updated", { detail: updatedSession }),
  );
  return json.data.accessToken;
}

function tryRefreshAccessToken() {
  if (!refreshRequest) {
    refreshRequest = performRefreshAccessToken().finally(() => {
      refreshRequest = null;
    });
  }
  return refreshRequest;
}

export async function apiRequest(endpoint, options = {}, retry = true) {
  const session = getAuthSession();
  const headers = {
    "Content-Type": "application/json",
    ...(session?.accessToken
      ? { Authorization: `Bearer ${session.accessToken}` }
      : {}),
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && retry) {
    if (session?.refreshToken) {
      const newAccessToken = await tryRefreshAccessToken();
      if (newAccessToken) {
        return apiRequest(
          endpoint,
          {
            ...options,
            headers: {
              ...options.headers,
              Authorization: `Bearer ${newAccessToken}`,
            },
          },
          false,
        );
      }
    } else if (session) {
      expireAuthSession();
    }
  }

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.message || "Terjadi kesalahan pada server");
    error.status = response.status;
    const retryAfter = response.headers.get("Retry-After");
    if (retryAfter) {
      error.retryAfter = Number(retryAfter);
    }
    throw error;
  }

  return result.data;
}

export const authApi = {
  login: (identifier, password) =>
    apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ identifier, password }),
    }),
  logout: (refreshToken) =>
    apiRequest(
      "/auth/logout",
      {
        method: "DELETE",
        body: JSON.stringify({ refreshToken }),
      },
      false,
    ),
  forgotPassword: (email) =>
    apiRequest("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  verifyOtp: (email, otp) =>
    apiRequest("/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify({ email, otp }),
    }),
  resetPassword: (email, otp, newPassword) =>
    apiRequest("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ email, otp, newPassword }),
    }),
};

export const userApi = {
  getProfile: () => apiRequest("/users/me"),
  updateMe: (payload) =>
    apiRequest("/users/me", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
};

export const adminApi = {
  getUsers: () => apiRequest("/admin/accounts"),
  createUser: (payload) =>
    apiRequest("/admin/accounts", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateUser: (id, payload) =>
    apiRequest(`/admin/accounts/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteUser: (id) =>
    apiRequest(`/admin/accounts/${id}`, {
      method: "DELETE",
    }),
};

export const transactionApi = {
  getAll: () => apiRequest("/transactions?deleted=false"),
  getActive: () => apiRequest("/transactions?deleted=false"),
  getDeleted: () => apiRequest("/transactions?deleted=true"),
  create: (payload) =>
    apiRequest("/transactions", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (id, payload) =>
    apiRequest(`/transactions/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  softDelete: (id) =>
    apiRequest(`/transactions/${id}`, {
      method: "DELETE",
    }),
  restore: (id) =>
    apiRequest(`/transactions/${id}/restore`, {
      method: "PATCH",
    }),
  restoreAll: () =>
    apiRequest("/transactions/restore-all", {
      method: "PATCH",
    }),
  permanentDelete: (id) =>
    apiRequest(`/transactions/${id}/permanent`, {
      method: "DELETE",
    }),
  emptyTrash: () =>
    apiRequest("/transactions/trash/empty", {
      method: "DELETE",
    }),
};
