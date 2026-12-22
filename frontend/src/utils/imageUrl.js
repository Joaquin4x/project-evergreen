import { API_BASE_URL } from "../services/api";
import { baseName } from "./text";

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

  // Se compara sin la extensión: una foto pasada a otro formato (MixPower.png → .webp)
  // sigue apareciendo en los productos que la tienen guardada con el nombre viejo.
  const name = baseName(imageUrl);
  const imageKey = Object.keys(images).find((key) => baseName(key) === name);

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
