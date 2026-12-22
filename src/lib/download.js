import { getAuthHeaders } from "./auth-client";
import { API_URL } from "./api";

// Product files are private. The browser asks the Express server with the user's JWT; the server
// checks for a paid order (or ownership) before it streams the file.
export const downloadProduct = async (productId) => {
  const res = await fetch(`${API_URL}/files/products/${productId}/download`, { headers: await getAuthHeaders(false) });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || "Download failed. Please try again.");
  }
  const disposition = res.headers.get("Content-Disposition") || "";
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition);
  const fileName = match ? decodeURIComponent(match[1]) : "pixelmart-download";
  const url = URL.createObjectURL(await res.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
};
