import Foto1 from "../assets/About.avif";
import Pistachos from "../assets/PISTACHOS.avif"
import Foto3 from "../assets/IMAGE.avif"
export const dashboardStats = [
  {
    id: 1,
    title: "Ventas del mes",
    value: "$128.500",
    change: "+12%",
    description: "respecto al mes anterior",
    type: "positive",
  },
  {
    id: 2,
    title: "Ganancia estimada",
    value: "$46.300",
    change: "+8%",
    description: "margen aproximado del 36%",
    type: "positive",
  },
  {
    id: 3,
    title: "Pedidos realizados",
    value: "84",
    change: "+16",
    description: "pedidos durante este mes",
    type: "positive",
  },
  {
    id: 4,
    title: "Stock bajo",
    value: "5",
    change: "Atención",
    description: "productos necesitan reposición",
    type: "warning",
  },
];
export const stockProducts = [
  {
    id: 1,
    name: "Mix Pistachos Premium",
    category: "Mixes",
    stock: 18,
    minimumStock: 8,
  },
  {
    id: 2,
    name: "Almendras naturales",
    category: "Frutos secos",
    stock: 12,
    minimumStock: 10,
  },
  {
    id: 3,
    name: "Pistachos tostados",
    category: "Pistachos",
    stock: 4,
    minimumStock: 8,
  },
  {
    id: 4,
    name: "Crema de maní",
    category: "Cremas",
    stock: 0,
    minimumStock: 6,
  },
];export const recentSales = [
  {
    id: 1001,
    customer: "Sofía Martínez",
    date: "12/07/2026",
    total: 1590,
    status: "En proceso",
    paymentMethod: "Mercado Pago",
    product: "Mix Pistachos Premium",
    image: Pistachos,
    size: "500g",
    quantity: 2,
  },
  {
    id: 1002,
    customer: "Lucas Fernández",
    date: "12/07/2026",
    total: 980,
    status: "Sin preparar",
    paymentMethod: "Transferencia",
    product: "Almendras naturales",
    image: Foto1,
    size: "500g",
    quantity: 2,
  },  {
    id: 1003,
    customer: "Lucas Fernández",
    date: "12/07/2026",
    total: 450,
    status: "Sin preparar",
    paymentMethod: "Transferencia",
    product: "Pistachos Tostados",
    image: Foto3,
    size: "250g",
    quantity: 3,
  },  {
    id: 1004,
    customer: "Matias Gonzales",
    date: "12/07/2026",
    total: 630,
    status: "Sin preparar",
    paymentMethod: "Transferencia",
    product: "Almendras naturales",
    image: Foto1,
    size: "1k",
    quantity: 1,
  },
];

export const projectionData = {
  currentRevenue: 128500,
  daysElapsed: 12,
  daysInMonth: 31,
  previousMonthRevenue: 115000,
};
export const adminProducts = [
  {
    id: 1,
    name: "Mix Pistachos Premium",
    image: Foto3,
    description: "Mix de pistachos, almendras, nueces y castañas.",
    sizes: [
      { label: "250g", price: 339 },
      { label: "500g", price: 599 },
      { label: "1kg", price: 1099 },
    ],
  },
  {
    id: 2,
    name: "Almendras naturales",
    image: Foto1,
    description: "Almendras naturales seleccionadas, frescas y crocantes.",
    sizes: [
      { label: "250g", price: 250 },
      { label: "500g", price: 420 },
      { label: "1kg", price: 790 },
    ],
  },
  {
    id: 3,
    name: "Pistachos tostados",
    image: Pistachos,
    description: "Pistachos tostados seleccionados de calidad premium.",
    sizes: [
      { label: "250g", price: 390 },
      { label: "500g", price: 700 },
      { label: "1kg", price: 1320 },
    ],
  },
];