import { STORAGE_KEYS } from "../constants/schoolConfig";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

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

async function tryRefreshAccessToken() {
  const session = getAuthSession();
  if (!session?.refreshToken) return null;

  const res = await fetch(`${BASE_URL}/auth/refresh`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken: session.refreshToken }),
  });

  if (!res.ok) {
    setAuthSession(null);
    return null;
  }

  const json = await res.json();
  const updatedSession = {
    ...session,
    accessToken: json.data.accessToken,
  };
  setAuthSession(updatedSession);
  return json.data.accessToken;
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

  if (response.status === 401 && retry && session?.refreshToken) {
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
  }

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.message || "Terjadi kesalahan pada server");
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
    apiRequest("/auth/logout", {
      method: "DELETE",
      body: JSON.stringify({ refreshToken }),
    }),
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
  getMe: () => apiRequest("/users/me"),
  updateMe: (payload) =>
    apiRequest("/users/me", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
};

export const adminApi = {
  getAccounts: () => apiRequest("/admin/accounts"),
  createAccount: (payload) =>
    apiRequest("/admin/accounts", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateAccount: (id, payload) =>
    apiRequest(`/admin/accounts/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteAccount: (id) =>
    apiRequest(`/admin/accounts/${id}`, {
      method: "DELETE",
    }),
};

export const transactionApi = {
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
