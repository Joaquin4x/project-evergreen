import Hero from "../components/layout/Hero";
import FeaturedProducts from "../components/product/FeaturedProducts";
import Benefits from "../components/sections/Benefits";
import Categories from "../components/sections/Categories";
import MixPromo from "../components/sections/MixPromo";
import Testimonials from "../components/sections/Testimonials";

function Home() {
  return (
    <>
      <Hero />
      <Categories />
      <FeaturedProducts />
      <MixPromo />
      <Benefits />
      <Testimonials/>
    </>
  );
}

export default Home;