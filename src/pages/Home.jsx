import Hero from "../components/layout/Hero";
import FeaturedProducts from "../components/product/FeaturedProducts";
import Benefits from "../components/sections/Benefits";
import Testimonials from "../components/sections/Testimonials";

function Home() {
  return (
    <>
      <Hero />
      <FeaturedProducts />
      <Benefits />
      <Testimonials/>
    </>
  );
}

export default Home;