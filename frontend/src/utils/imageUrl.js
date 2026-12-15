// Resuelve el image_url guardado en la BD (p. ej. "/images/MixPremium.jpg")
// al archivo correspondiente de src/assets, o devuelve la URL si ya es absoluta.
const images = import.meta.glob("../assets/*", {
  eager: true,
  query: "?url",
  import: "default",
});

export function getImageUrl(imageUrl) {
  if (!imageUrl) return null;
  if (imageUrl.startsWith("http")) return imageUrl;

  const fileName = imageUrl.split("/").pop();
  const imageKey = Object.keys(images).find(
    (key) => key.split("/").pop() === fileName,
  );

  return imageKey ? images[imageKey] : null;
}
