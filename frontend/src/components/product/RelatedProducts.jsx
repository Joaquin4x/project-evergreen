import { useEffect, useState } from "react";

import ProductCard from "./ProductCard";
import { getActiveProducts } from "../../services/productService";

const LIMIT = 4;

/**
 * "También te puede gustar": primero productos de la misma categoría,
 * y si no alcanzan, se completa con otros. Solo los que tienen stock.
 */
function RelatedProducts({ product }) {
  const [related, setRelated] = useState([]);

  useEffect(() => {
    let cancelled = false;
    getActiveProducts()
      .then((products) => {
        if (cancelled) return;
        const others = products.filter((p) => p.id !== product.id && p.stock > 0);
        const sameCategory = others.filter((p) => p.categoryId === product.categoryId);
        const rest = others.filter((p) => p.categoryId !== product.categoryId);
        setRelated([...sameCategory, ...rest].slice(0, LIMIT));
      })
      .catch((error) => console.error("Error al cargar productos relacionados:", error));
    return () => {
      cancelled = true;
    };
  }, [product.id, product.categoryId]);

  if (related.length === 0) return null;

  return (
    <section aria-labelledby="related-title" className="mt-24 border-t border-[#C7A15A]/10 pt-16">
      <span className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
        Seguí explorando
      </span>
      <h2 id="related-title" className="mt-3 text-3xl font-bold md:text-4xl">
        También te puede gustar
      </h2>

      <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {related.map((item) => (
          <ProductCard key={item.id} product={item} />
        ))}
      </div>
    </section>
  );
}

export default RelatedProducts;
