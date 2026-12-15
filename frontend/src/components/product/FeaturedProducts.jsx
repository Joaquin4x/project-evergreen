import Container from "../layout/Container";
import Section from "../ui/Section";
import ProductCard from "./ProductCard";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getFeaturedProducts } from "../../services/productService";

/** Los destacados se eligen en el panel (Productos → estrella); acá solo se ocultan los sin stock. */
const inStock = (product) => product.stock > 0;

const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.16,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 35,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

function FeaturedProducts() {
  const [featuredProducts, setFeaturedProducts] = useState([]);

  useEffect(() => {
    let cancelled = false;
    getFeaturedProducts()
      .then((products) => {
        if (!cancelled) setFeaturedProducts(products.filter(inStock));
      })
      .catch((error) => console.error("Error al cargar destacados:", error));
    return () => {
      cancelled = true;
    };
  }, []);

  if (featuredProducts.length === 0) return null;

  // Con menos de 4 destacados la fila se achica y queda centrada.
  const columns = {
    1: "mx-auto max-w-xs",
    2: "mx-auto max-w-2xl sm:grid-cols-2",
    3: "mx-auto max-w-5xl sm:grid-cols-2 lg:grid-cols-3",
  }[featuredProducts.length] ?? "sm:grid-cols-2 lg:grid-cols-4";

  return (
    <Section id="productos" className="bg-[#0B0F0C] text-[#F3EFE6]">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-14 mx-auto max-w-3xl text-center"
        >
          <span className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
            Favoritos
          </span>

          <h2 className="mt-4 text-4xl font-bold text-[#F3EFE6] md:text-5xl">
            Elegidos por nuestros clientes
          </h2>
          <br />
          <p className="mt-5 text-lg leading-relaxed text-[#B8B3A7]">
            Una selección de productos destacados por su calidad, sabor y
            confianza.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className={`grid gap-8 ${columns}`}
        >
          {featuredProducts.map((product) => (
            <motion.div key={product.id} variants={itemVariants}>
              <ProductCard product={product} />
            </motion.div>
          ))}
        </motion.div>

        <div className="mt-12 text-center">
          <Link
            to="/catalogo"
            className="inline-flex items-center rounded-full border border-[#C7A15A] px-6 py-3 font-semibold text-[#C7A15A] transition hover:bg-[#C7A15A] hover:text-[#101511]"
          >
            Ver todo el catálogo →
          </Link>
        </div>
      </Container>
    </Section>
  );
}

export default FeaturedProducts;