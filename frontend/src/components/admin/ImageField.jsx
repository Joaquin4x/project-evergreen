import { useMemo, useState } from "react";
import { ImageOff, Upload } from "lucide-react";
import { uploadImage } from "../../services/imageService";
import { apiErrorMessage } from "../../services/orderService";
import { availableImages, getImageUrl } from "../../utils/imageUrl";

const inputClass =
  "w-full rounded-xl border border-[#C7A15A]/20 bg-[#101511] px-4 py-3 text-[#F3EFE6] outline-none transition placeholder:text-[#6F6B62] focus:border-[#C7A15A]";

/** Foto de un producto o categoría: subir una, elegir una del sitio o pegar una URL. */
export default function ImageField({ id, value, emptyLabel, onChange, onUploadingChange }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const images = useMemo(() => availableImages(), []);
  const previewUrl = getImageUrl(value);

  async function handleFile(event) {
    const file = event.target.files[0];
    event.target.value = ""; // permite volver a elegir el mismo archivo
    if (!file) return;
    setUploading(true);
    onUploadingChange(true);
    setError("");
    try {
      onChange(await uploadImage(file));
    } catch (err) {
      setError(err.isAxiosError ? apiErrorMessage(err, "No pudimos subir la foto. Intentá de nuevo.") : err.message);
    } finally {
      setUploading(false);
      onUploadingChange(false);
    }
  }

  return (
    <div className="flex gap-4">
      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#C7A15A]/15 bg-[#101511]">
        {previewUrl ? (
          <img src={previewUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <ImageOff size={24} className="text-[#5C5A52]" aria-hidden="true" />
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        {/* Sin HEIC en la lista, el iPhone convierte la foto a JPEG solo. */}
        <label
          className={`relative flex items-center justify-center gap-2 rounded-xl border border-[#C7A15A]/40 px-4 py-3 text-sm font-semibold text-[#C7A15A] transition focus-within:border-[#C7A15A] hover:bg-[#C7A15A]/10 ${
            uploading ? "cursor-wait opacity-60" : "cursor-pointer"
          }`}
        >
          <Upload size={17} aria-hidden="true" />
          {uploading ? "Subiendo…" : "Subir foto"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            disabled={uploading}
            onChange={handleFile}
            className="sr-only"
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-300">
            {error}
          </p>
        )}
        <select
          aria-label="Imagen del sitio"
          className={inputClass}
          value={images.some((image) => image.value === value) ? value : ""}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">{emptyLabel}</option>
          {images.map((image) => (
            <option key={image.value} value={image.value}>
              {image.name}
            </option>
          ))}
        </select>
        <input
          id={id}
          className={inputClass}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://… o /images/archivo.avif"
        />
        {value && !previewUrl && (
          <p className="text-xs text-amber-200">No encontramos esa imagen en el sitio.</p>
        )}
      </div>
    </div>
  );
}
