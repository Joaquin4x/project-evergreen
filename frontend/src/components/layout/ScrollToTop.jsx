import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Al pasar a otra página vuelve arriba. Solo mira la ruta: cambiar filtros
 * del catálogo (?categoria=) no mueve la pantalla. Con un #ancla no hace nada.
 */
function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash]);

  return null;
}

export default ScrollToTop;
