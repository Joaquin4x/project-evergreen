import { API_BASE_URL } from "../services/api";

// Resuelve el image_url guardado en la BD (p. ej. "/images/MixPremium.jpg")
// al archivo correspondiente de src/assets. Las subidas desde el panel ("/api/images/5")
// las sirve el backend, y una URL absoluta se usa tal cual.
const images = import.meta.glob("../assets/*", {
  eager: true,
  query: "?url",
  import: "default",
});

export function getImageUrl(imageUrl) {
  if (!imageUrl) return null;
  if (imageUrl.startsWith("http")) return imageUrl;

  if (imageUrl.startsWith("/api/images/")) return API_BASE_URL + imageUrl.slice("/api".length);

  const fileName = imageUrl.split("/").pop();
  const imageKey = Object.keys(images).find(
    (key) => key.split("/").pop() === fileName,
  );

  return imageKey ? images[imageKey] : null;
}

/** Imágenes de producto incluidas en el sitio, como se guardan en la BD ("/images/archivo"). */
export function availableImages() {
  return Object.keys(images)
    .map((key) => key.split("/").pop())
    .filter((name) => /\.(avif|jpe?g|png|webp)$/i.test(name))
    .sort((a, b) => a.localeCompare(b, "es"))
    .map((name) => ({ name, value: `/images/${name}`, url: images[`../assets/${name}`] }));
}
