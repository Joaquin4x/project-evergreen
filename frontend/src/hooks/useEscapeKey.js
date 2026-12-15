import { useEffect } from "react";

/** Llama a `onEscape` al apretar Escape mientras `active` sea true (ventanas, paneles). */
export default function useEscapeKey(active, onEscape) {
  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onEscape();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, onEscape]);
}
