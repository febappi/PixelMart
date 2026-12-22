import { getAuthHeaders } from "./auth-client";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// Calls the Express API from the browser. auth: true attaches a fresh Better Auth JWT.
export const apiFetch = async (endpoint, { auth = false, body, headers, ...options } = {}) => {
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  const finalHeaders = {
    ...(auth ? await getAuthHeaders(!isForm) : !isForm && body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...headers,
  };

  let res;
  try {
    res = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: finalHeaders,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Could not reach the server. Please check your connection.", 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.message || "Something went wrong. Please try again.", res.status, data.code);
  return data;
};

// Builds a query string from an object, skipping empty values
export const toQuery = (params = {}) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") search.set(key, String(value));
  });
  const text = search.toString();
  return text ? `?${text}` : "";
};
