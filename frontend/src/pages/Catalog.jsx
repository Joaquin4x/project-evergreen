import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Container from "../components/layout/Container";
import ProductCard from "../components/product/ProductCard";
import { getCategories } from "../services/categoryService";
import { getActiveProducts } from "../services/productService";
import { categoriesWithProducts } from "../utils/categories";
import usePageMeta from "../hooks/usePageMeta";

function Catalog() {
  const [data, setData] = useState({ products: [], categories: [], loading: true, error: false });
  const [reloadKey, setReloadKey] = useState(0);

  // La categoría elegida vive en la URL (?categoria=frutos-secos) para que
  // los enlaces de la home y del footer abran el catálogo ya filtrado.
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSlug = searchParams.get("categoria") ?? "";

  useEffect(() => {
    let cancelled = false;
    Promise.all([getActiveProducts(), getCategories()])
      .then(([products, categories]) => {
        if (!cancelled) setData({ products, categories, loading: false, error: false });
      })
      .catch((error) => {
        console.error("Error al cargar el catálogo:", error);
        if (!cancelled) setData((current) => ({ ...current, loading: false, error: true }));
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const categories = useMemo(
    () => categoriesWithProducts(data.categories, data.products),
    [data.categories, data.products],
  );
  const activeCategory = categories.find((category) => category.slug === activeSlug);

  usePageMeta(
    data.loading ? null : activeCategory ? `${activeCategory.name} en Uruguay` : "Catálogo",
    `${activeCategory?.description ? `${activeCategory.description} ` : ""}Comprá frutos secos, semillas, granola y mixes con envío a todo Uruguay.`,
  );

  const filteredProducts = activeCategory
    ? data.products.filter((product) => product.categoryId === activeCategory.id)
    : data.products;

  function selectCategory(slug) {
    setSearchParams(slug ? { categoria: slug } : {}, { replace: true });
  }

  const chipClass = (active) =>
    `shrink-0 rounded-full border px-5 py-2 text-sm font-semibold whitespace-nowrap transition ${
      active
        ? "border-[#C7A15A] bg-[#C7A15A] text-[#101511]"
        : "border-[#C7A15A]/20 text-[#B8B3A7] hover:border-[#C7A15A] hover:text-[#C7A15A]"
    }`;

  return (
    <main className="min-h-screen bg-[#101511] pt-28 pb-20 text-[#F3EFE6]">
      <Container>
        <div className="mb-12">
          <span className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
            Productos
          </span>
          <div>
            <h1 className="mt-4 text-5xl font-bold">Nuestro catálogo</h1>
            <p className="mx-auto mt-4 max-w-2xl text-[#B8B3A7]">
              Descubrí todos nuestros productos seleccionados para una
              alimentación natural y de calidad.
            </p>
            <Link
              to="/armar-mix"
              className="mt-6 inline-flex items-center rounded-full border border-[#C7A15A] px-5 py-2 text-sm font-semibold text-[#C7A15A] transition hover:bg-[#C7A15A] hover:text-[#101511]"
            >
              ¿Preferís elegir vos? Armá tu propio mix →
            </Link>
          </div>
        </div>

        {categories.length > 1 && (
          <div className="-mx-4 mb-12 flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:flex-wrap md:justify-center md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden" role="group" aria-label="Filtrar por categoría">
            <button
              type="button"
              aria-pressed={!activeCategory}
              onClick={() => selectCategory("")}
              className={chipClass(!activeCategory)}
            >
              Todos
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                aria-pressed={activeCategory?.id === category.id}
                onClick={() => selectCategory(category.slug)}
                className={chipClass(activeCategory?.id === category.id)}
              >
                {category.name}
              </button>
            ))}
          </div>
        )}

        {data.loading ? (
          <p className="py-20 text-[#B8B3A7]">Cargando productos…</p>
        ) : data.error ? (
          <div className="py-20">
            <p className="text-xl font-semibold">No pudimos cargar los productos.</p>
            <button
              type="button"
              onClick={() => {
                setData((current) => ({ ...current, loading: true, error: false }));
                setReloadKey((key) => key + 1);
              }}
              className="mt-4 text-[#C7A15A] underline-offset-4 hover:underline"
            >
              Reintentar
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <p className="py-20 text-[#B8B3A7]">Todavía no hay productos en esta categoría.</p>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </Container>
    </main>
  );
}

export default Catalog;
