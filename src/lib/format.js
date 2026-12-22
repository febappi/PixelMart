export const formatMoney = (value) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(Number(value) || 0);

export const formatMoneyExact = (value) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(Number(value) || 0);

export const formatDate = (value) =>
  value ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value)) : "";

export const formatDateTime = (value) =>
  value
    ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value))
    : "";

export const formatMonth = (key) => {
  const [year, month] = String(key).split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { month: "short" }).format(new Date(Date.UTC(year, month - 1, 1)));
};

// File sizes in the units buyers expect: 820 KB, 3.4 MB
export const formatFileSize = (bytes) => {
  const size = Number(bytes) || 0;
  if (size < 1024) return { value: size, unit: "B" };
  if (size < 1024 * 1024) return { value: Math.round(size / 1024), unit: "KB" };
  return { value: Math.round((size / 1024 / 1024) * 10) / 10, unit: "MB" };
};

export const timeAgo = (value) => {
  if (!value) return "";
  const days = Math.floor((Date.now() - new Date(value).getTime()) / 86400000);
  if (days < 1) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months > 1 ? "s" : ""} ago`;
  const years = Math.floor(months / 12);
  return `${years} year${years > 1 ? "s" : ""} ago`;
};

export const finalPrice = (product) => product?.discountPrice ?? product?.price ?? 0;

export const orderNumber = (order) => order?.orderNumber || `PM-${String(order?._id || "").slice(-8).toUpperCase()}`;

// Up to two initials for avatar fallbacks ("Nadia Rahman" -> "NR")
export const initialsOf = (name = "") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "PM";
