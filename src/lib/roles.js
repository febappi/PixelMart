export const ROLES = ["buyer", "seller", "admin"];

export const dashboardPaths = {
  buyer: "/dashboard/buyer",
  seller: "/dashboard/seller",
  admin: "/dashboard/admin",
};

export const roleLabels = { buyer: "Buyer", seller: "Seller", admin: "Admin" };

// Only same-site paths are allowed as a "back to" target after login
export const safeRedirect = (value, fallback = "/") =>
  typeof value === "string" && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\") ? value : fallback;
