
const API = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export function getImageUrl(value) {
  if (!value || typeof value !== "string") return "";

  const url = value.trim();
  if (!url) return "";

  // Convert relative backend image paths into full URLs.
  if (url.startsWith("/")) {
    return `${API}${url}`;
  }

  // Replace localhost URLs when displaying production data.
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(url)) {
    try {
      const parsed = new URL(url);
      return `${API}${parsed.pathname}${parsed.search}`;
    } catch {
      return "";
    }
  }

  return /^https?:\/\//i.test(url) ? url : "";
}

function normalizeProduct(product) {
  const images = Array.isArray(product.images)
    ? product.images
    : (() => {
        try {
          return JSON.parse(product.images || "[]");
        } catch {
          return [];
        }
      })();

  const normalizedImages = images
    .map(getImageUrl)
    .filter(Boolean)
    .slice(0, 3);

  const mainImage =
    getImageUrl(product.image) ||
    normalizedImages[0] ||
    "";

  return {
    ...product,
    image: mainImage,
    images: normalizedImages.length
      ? normalizedImages
      : mainImage
        ? [mainImage]
        : [],
  };
}

export async function fetchProducts() {
  const response = await fetch(
    `${API}/api/admin/products/public`
  );

  if (!response.ok) {
    throw new Error(`Products API error: ${response.status}`);
  }

  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || "Unable to fetch products.");
  }

  return (data.products || []).map(normalizeProduct);
}
