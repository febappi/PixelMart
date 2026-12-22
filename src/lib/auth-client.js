import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [jwtClient()],
});

// A fresh 15-minute JWT for calls to the Express API
export const getToken = async () => {
  const { data } = await authClient.token();
  return data?.token || null;
};

export const getAuthHeaders = async (json = true) => {
  const token = await getToken();
  if (!token) throw new Error("Your session has expired. Please log in again.");
  return json ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` } : { Authorization: `Bearer ${token}` };
};
