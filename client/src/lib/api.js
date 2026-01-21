const API_URL = import.meta.env.VITE_API_URL || "https://studyspot-8lxi.onrender.com";

const request = async (path, options = {}) => {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {})
    },
    ...options
  });
  if (response.status === 204) {
    return { ok: true };
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    return { error: data.error || "Request failed" };
  }
  return data;
};

export const getSpots = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return request(`/api/spots${query ? `?${query}` : ""}`);
};

export const getSpot = (id) => request(`/api/spots/${id}`);

export const getRankings = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return request(`/api/rankings${query ? `?${query}` : ""}`);
};

export const loginUser = (payload) => request("/api/auth/login", { method: "POST", body: JSON.stringify(payload) });

export const registerUser = (payload) =>
  request("/api/auth/register", { method: "POST", body: JSON.stringify(payload) });

export const getProfile = (token) => request("/api/users/me", { token });

export const createReview = (spotId, payload, token) =>
  request(`/api/spots/${spotId}/reviews`, { method: "POST", body: JSON.stringify(payload), token });

export const createSpot = (payload, token) =>
  request("/api/spots", { method: "POST", body: JSON.stringify(payload), token });

export const saveSpot = (spotId, token) =>
  request("/api/users/me/saves", { method: "POST", body: JSON.stringify({ spotId }), token });

export const unsaveSpot = (spotId, token) =>
  request(`/api/users/me/saves/${spotId}`, { method: "DELETE", token });
