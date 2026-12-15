import Container from "../layout/Container";
import Section from "../ui/Section";
import ProductCard from "./ProductCard";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getActiveProducts } from "../../services/productService";

const FEATURED_COUNT = 4;

/**
 * Hasta 4 productos con stock y foto: primero los mixes armados (los más
 * vistosos), después el resto. No hay un campo "destacado" en la base todavía.
 */
function pickFeatured(products) {
  return products
    .filter((product) => product.stock > 0 && product.imageUrl)
    .sort(
      (a, b) =>
        Number(b.productType === "MIX") - Number(a.productType === "MIX") ||
        a.name.localeCompare(b.name, "es"),
    )
    .slice(0, FEATURED_COUNT);
}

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
    getActiveProducts()
      .then((products) => {
        if (!cancelled) setFeaturedProducts(pickFeatured(products));
      })
      .catch((error) => console.error("Error al cargar destacados:", error));
    return () => {
      cancelled = true;
    };
  }, []);

  if (featuredProducts.length === 0) return null;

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
          className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4"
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