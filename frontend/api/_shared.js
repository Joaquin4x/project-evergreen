import { categorySlug } from "../src/utils/categories.js";
import { baseName } from "../src/utils/text.js";

export const API_URL = process.env.VITE_API_URL || "https://project-evergreen-production.up.railway.app/api";

export const siteUrl = (request) => `https://${request.headers.host}`;

export const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

/** Foto en JPEG: las del sitio tienen su copia en /og (scripts/share_images.py) y las subidas ya lo son. */
export function shareImage(imageUrl, site) {
  if (!imageUrl) return `${site}/og/hero-image.jpg`;
  if (imageUrl.startsWith("http")) return imageUrl;
  if (imageUrl.startsWith("/api/images/")) return API_URL + imageUrl.slice("/api".length);
  return `${site}/og/${categorySlug(baseName(imageUrl))}.jpg`;
}
