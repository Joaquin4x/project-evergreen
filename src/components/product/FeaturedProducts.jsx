import Container from "../layout/Container";
import Section from "../ui/Section";
import Title from "../ui/Title";
import ProductCard from "./ProductCard";
import { featuredProducts } from "../../data/products";

function FeaturedProducts() {
  return (
    <Section id="productos" className="bg-[#0B0F0C] text-[#F3EFE6]">
      <Container>
        <div className="mb-12 max-w-2xl">
          <span className="text-[#C7A15A] uppercase tracking-[0.3em] text-sm">
            Favoritos
          </span>

          <Title>Nuestros favoritos</Title>

          <p className="mt-4 text-[#B8B3A7] text-lg">
            Productos seleccionados por quienes eligen calidad, sabor y confianza
            todos los días.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              image={product.image}
              title={product.title}
              weight={product.weight}
              price={product.price}
              bestseller={product.bestseller}
            />
          ))}
        </div>
      </Container>
    </Section>
  );
}

export default FeaturedProducts;