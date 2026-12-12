import type {
  AuthResponse,
  Car,
  RecommendationPreferences,
  RecommendationResponse,
  SavedSearch,
  User,
} from "../types";

const API_BASE =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") ||
  (import.meta.env.PROD ? "" : "http://localhost:5000");

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof data.message === "string"
        ? data.message
        : `Request failed with status ${res.status}`;
    throw new Error(message);
  }
  return data as T;
}

export async function checkBackendHealth(): Promise<{
  message: string;
  storage: string;
}> {
  const res = await fetch(`${API_BASE}/api/health`);
  return parseJsonResponse<{ message: string; storage: string }>(res);
}

export async function loginUser(payload: {
  email: string;
  password: string;
  rememberMe: boolean;
}): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<AuthResponse>(res);
}

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
  location: string;
}): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<AuthResponse>(res);
}

export async function fetchCurrentUser(token: string): Promise<User> {
  const res = await fetch(`${API_BASE}/api/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await parseJsonResponse<{ user: User }>(res);
  return data.user;
}

export async function fetchAllCars(query?: string): Promise<Car[]> {
  const url = query
    ? `${API_BASE}/api/cars?q=${encodeURIComponent(query)}`
    : `${API_BASE}/api/cars`;
  const res = await fetch(url);
  const data = await parseJsonResponse<{ cars: Car[] }>(res);
  return data.cars;
}

export async function fetchRecommendations(
  preferences: RecommendationPreferences
): Promise<RecommendationResponse> {
  const res = await fetch(`${API_BASE}/api/cars/recommend`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(preferences),
  });
  return parseJsonResponse<RecommendationResponse>(res);
}

export async function toggleSavedCarApi(
  token: string,
  carSlug: string
): Promise<string[]> {
  const res = await fetch(`${API_BASE}/api/garage/toggle`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ carSlug }),
  });
  const data = await parseJsonResponse<{ savedCarIds: string[] }>(res);
  return data.savedCarIds;
}

export async function saveSearchProfileApi(
  token: string,
  label: string,
  preferences: RecommendationPreferences
): Promise<SavedSearch[]> {
  const res = await fetch(`${API_BASE}/api/garage/searches`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ label, preferences }),
  });
  const data = await parseJsonResponse<{ savedSearches: SavedSearch[] }>(res);
  return data.savedSearches;
}

export async function deleteSavedSearchApi(
  token: string,
  searchId: string
): Promise<SavedSearch[]> {
  const res = await fetch(`${API_BASE}/api/garage/searches/${searchId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await parseJsonResponse<{ savedSearches: SavedSearch[] }>(res);
  return data.savedSearches;
}
