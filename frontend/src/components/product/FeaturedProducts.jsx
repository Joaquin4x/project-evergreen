import Container from "../layout/Container";
import Section from "../ui/Section";
import ProductCard from "./ProductCard";
import { featuredProducts } from "../../data/products";
import { motion } from "framer-motion";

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
      </Container>
    </Section>
  );
}

export default FeaturedProducts;