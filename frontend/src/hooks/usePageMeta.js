import { useEffect } from "react";

/**
 * Título de la pestaña y descripción que muestra Google. Sin título no cambia nada (datos todavía
 * cargando). `page` lo vuelve a aplicar al cambiar de página aunque el texto sea el mismo.
 */
export default function usePageMeta(title, description, page) {
  useEffect(() => {
    if (!title) return;
    document.title = `${title} · Natural Chill`;
    document.querySelector('meta[name="description"]').content = description;
  }, [title, description, page]);
}
