import { useState, useEffect } from "react";
import { categories } from "../data/products";
import Container from "../components/layout/Container";
import { Link } from "react-router-dom";
import ProductCard from "../components/product/ProductCard";
import { getProducts } from "../services/productService";

function Catalog() {
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [products, setProducts] = useState([]);
  const filteredProducts =
    activeCategory === "Todos"
      ? products
      : products.filter((product) => product.category === activeCategory);
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (error) {
        console.error("Error al cargar productos:", error);
      }
    };

    loadProducts();
  }, []);
  return (
    <main className="min-h-screen bg-[#101511] pt-28 text-[#F3EFE6]">
      <Container>
        <div className="mb-12">
          <span className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
            Productos
          </span>
          <div>
            <h1 className="mt-4 text-5xl font-bold">Nuestro catálogo</h1>
            <br />
            <p className="mt-4 max-w-2xl text-[#B8B3A7] text-center justify-center">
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

        <div className="mb-12 flex gap-4 overflow-x-auto pb-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`rounded-full border px-5 py-2 text-sm font-semibold transition ${
                activeCategory === category
                  ? "border-[#C7A15A] bg-[#C7A15A] text-[#101511]"
                  : "border-[#C7A15A]/20 text-[#B8B3A7] hover:border-[#C7A15A] hover:text-[#C7A15A]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </Container>
    </main>
  );
}

export default Catalog;
