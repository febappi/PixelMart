import "server-only";
import { getServerToken } from "./session";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

// Public data for server components. Returns null when the API is down, so pages can show an error state.
export const publicFetch = async (path, { revalidate = 60 } = {}) => {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate } });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
};

// Private data for server components, sent with the signed-in user's JWT
export const serverFetch = async (path) => {
  try {
    const token = await getServerToken();
    if (!token) return null;
    const res = await fetch(`${API_URL}${path}`, { cache: "no-store", headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
};
