import Container from "../layout/Container";
import Section from "../ui/Section";
import Title from "../ui/Title";
import ProductCard from "./ProductCard";
import { featuredProducts } from "../../data/products";

function FeaturedProducts() {
  return (
    <Section id="productos" className="bg-[#0B0F0C] text-[#F3EFE6]">
      <Container>
        <div className="mb-14 text-center max-w-3xl mx-auto">
          <span className="text-[#C7A15A] uppercase tracking-[0.35em] text-xs">
            Favoritos
          </span>

          <h2 className="mt-4 text-4xl md:text-5xl font-bold text-[#F3EFE6]">
            Elegidos por nuestros clientes
          </h2>

          <p className="mt-5 text-[#B8B3A7] text-lg leading-relaxed">
            Una selección de productos destacados por su calidad, sabor y
            confianza.
          </p>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {" "}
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
