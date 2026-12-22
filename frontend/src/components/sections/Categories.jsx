import { ArrowUpRight } from "lucide-react";
import Container from "../layout/Container";
import Section from "../ui/Section";

import { m as motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCategories } from "../../services/categoryService";
import { getActiveProducts } from "../../services/productService";
import { categoriesWithProducts, catalogUrl } from "../../utils/categories";
import { getImageUrl } from "../../utils/imageUrl";

function Categories() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getCategories(), getActiveProducts()])
      .then(([categoryData, products]) => {
        if (!cancelled) {
          // Las que se marcaron "Mostrar en la home" en el panel y tienen productos a la venta.
          const onHome = categoryData.filter((category) => category.showOnHome);
          setCategories(categoriesWithProducts(onHome, products));
        }
      })
      .catch((error) => console.error("Error al cargar categorías:", error));
    return () => {
      cancelled = true;
    };
  }, []);

  // Sin categorías elegidas (o si la API no responde) la sección no se muestra.
  if (categories.length === 0) return null;

  const columns = { 1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3" }[categories.length];

  return (
    <Section className="bg-[#0B0F0C] text-[#F3EFE6]">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-10">
            <span className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
              Explorá
            </span>

            <h2 className="mt-3 text-5xl font-bold md:text-6xl">Categorías</h2>
          </div>

          <div className={`grid gap-6 ${columns}`}>
            {categories.map((category) => (
              <Link
                key={category.id}
                to={catalogUrl(category.name)}
                className="group relative block h-[420px] overflow-hidden rounded-2xl bg-[#182018] md:h-[520px]"
              >
                {getImageUrl(category.imageUrl) && (
                  <img loading="lazy"
                    src={getImageUrl(category.imageUrl)}
                    alt=""
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/10 transition-opacity duration-300 group-hover:opacity-85" />

                <div className="absolute inset-x-0 bottom-0 p-8 text-left">
                  <h3 className="text-3xl font-bold uppercase [text-shadow:0_2px_12px_rgba(0,0,0,0.6)]">{category.name}</h3>

                  <p className="mt-3 max-w-xs text-sm font-medium uppercase leading-relaxed tracking-wide text-[#F3EFE6]/90 [text-shadow:0_1px_8px_rgba(0,0,0,0.7)]">
                    {category.description ||
                      `${category.count} ${category.count === 1 ? "producto" : "productos"}`}
                  </p>

                  <span className="mt-8 inline-flex items-center gap-3 rounded-full border border-[#F3EFE6]/60 bg-[#56613A]/80 px-5 py-2 font-semibold text-[#F3EFE6] transition group-hover:bg-[#C7A15A] group-hover:text-[#101511]">
                    Ver productos
                    <ArrowUpRight size={18} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </motion.div>
      </Container>
    </Section>
  );
}

export default Categories;
