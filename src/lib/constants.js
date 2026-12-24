export const FILE_TYPES = ["ZIP", "PDF", "EPUB", "FIG", "PSD", "AI", "SKETCH", "PPTX", "KEY", "SVG", "PNG", "TTF"];

export const FILE_EXTENSIONS = ".zip,.pdf,.epub,.fig,.psd,.ai,.sketch,.pptx,.key,.svg,.png,.ttf,.otf";

export const MAX_PRODUCT_FILE_MB = 4;

export const SORT_OPTIONS = [
  { value: "newest", label: "Recently added" },
  { value: "popular", label: "Best selling" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

export const COMMISSION_RATE = 0.1;

// The server's ai/siteInfo.js repeats the contact details for the assistant; change both together
export const SITE = {
  name: "PixelMart",
  tagline: "Digital assets, inspected before you buy.",
  email: "febappi@gmail.com",
  phone: "+880 1721 889990",
  address: "Dhaka, Bangladesh",
};

// The highest price the server accepts for a product
export const MAX_PRICE = 1000;
