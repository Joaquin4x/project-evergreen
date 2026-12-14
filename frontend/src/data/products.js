import heroImage from "../assets/hero-image.jpg";
import MixPremium from "../assets/MixPremium.jpg";
export const categories = [
  "Todos",
  "Frutos secos",
  "Semillas",
  "Mixes",
  "Granolas",
  "Pistachos",
];

export const products = [
  {
    id: 1,
    title: "Mix Pistachos Premium",
    category: "Mixes",
    sizes: [
      { label: "250g", price: 339 },
      { label: "500g", price: 599 },
      { label: "1kg", price: 1199 },
    ],
    image: MixPremium,
    bestseller: true,
    description:
      "Ideal como snack saludable entre comidas, para agregar a tu bowl de desayuno, o como topping en ensaladas y yogur. Sin conservantes, sin azúcar agregada, sin sal, 100% natural. Disponible en bolsa de 250g, 500g y 1kg. Envío a todo Uruguay, gratis a partir de $2.500 en compras.",
    info: [
      "Composición: pistachos, castañas de cajú, almendras, nueces, pasas de uva",
      "Sin conservantes ni aditivos",
      "Sin azúcar agregada, sin sal",
      "Fuente de omega-3, vitamina E, magnesio y potasio",
      "Sugerencias: snack directo, topping para yogur, ensaladas, bowls de desayuno",
    ],
  },
  {
    id: 2,
    title: "Almendras Naturales",
    category: "Frutos secos",
    sizes: [
      { label: "250g", price: 339 },
      { label: "500g", price: 599 },
      { label: "1kg", price: 1199 },
    ],
    image: heroImage,
    bestseller: true,
    description:
      "Ideal como snack saludable entre comidas, para agregar a tu bowl de desayuno, o como topping en ensaladas y yogur. Sin conservantes, sin azúcar agregada, sin sal, 100% natural. Disponible en bolsa de 250g, 500g y 1kg. Envío a todo Uruguay, gratis a partir de $2.500 en compras.",
    info: [
      "Composición: pistachos, castañas de cajú, almendras, nueces, pasas de uva",
      "Sin conservantes ni aditivos",
      "Sin azúcar agregada, sin sal",
      "Fuente de omega-3, vitamina E, magnesio y potasio",
      "Sugerencias: snack directo, topping para yogur, ensaladas, bowls de desayuno",
    ],
  },
];

export const featuredProducts = [
  {
    id: 1,
    title: "Mix Premium",
    description: "Mix de almendras, nueces y castañas premium.",
    weight: "500 g",
    price: 599,
    image: MixPremium,
    bestseller: true,
  },
  {
    id: 2,
    title: "Almendras Naturales",
    description: "Mix de almendras, nueces y castañas premium.",
    weight: "500 g",
    price: 420,
    image: heroImage,
    bestseller: false,
  },
  {
    id: 3,
    title: "Pistachos Tostados",
    description: "Mix de almendras, nueces y castañas premium.",
    weight: "500 g",
    price: 700,
    image: heroImage,
    bestseller: true,
  },
  {
    id: 4,
    title: "Crema de Maní",
    description: "Mix de almendras, nueces y castañas premium.",
    weight: "320 g",
    price: 250,
    image: heroImage,
    bestseller: false,
  },
];
