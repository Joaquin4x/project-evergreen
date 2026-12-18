import api from "./api";

const MAX_SIDE = 1200;

/** Achica la foto y la pasa a JPEG: una de celular de 5 MB queda en unos 200 KB. */
async function toJpeg(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  // JPEG no tiene transparencia: se rellena con el color de las tarjetas del sitio.
  context.fillStyle = "#182018";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
}

/** Sube una foto y devuelve el imageUrl para guardar en el producto o la categoría. */
export async function uploadImage(file) {
  let jpeg;
  try {
    jpeg = await toJpeg(file);
  } catch {
    throw new Error("No pudimos leer esa foto. Probá con un JPG o PNG.");
  }
  const response = await api.post("/images", jpeg, { headers: { "Content-Type": "image/jpeg" } });
  return response.data.imageUrl;
}
