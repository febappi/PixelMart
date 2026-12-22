import { apiFetch } from "./api";

export const uploadImage = async (file) => {
  const body = new FormData();
  body.append("image", file);
  const res = await fetch("/api/upload", { method: "POST", body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Image upload failed.");
  return data.url;
};

// Product files go privately to the Express server (GridFS); only the returned key is saved on the product
export const uploadProductFile = async (file) => {
  const body = new FormData();
  body.append("file", file);
  return apiFetch("/files", { method: "POST", auth: true, body });
};
