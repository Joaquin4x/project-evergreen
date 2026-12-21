import { catalogUrl, categoriesWithProducts } from "../src/utils/categories.js";
import { API_URL, escapeHtml, siteUrl } from "./_shared.js";

const PAGES = ["/", "/catalogo", "/armar-mix", "/nosotros", "/contacto", "/terminos"];

async function get(path) {
  const reply = await fetch(API_URL + path, { signal: AbortSignal.timeout(8000) });
  if (!reply.ok) throw new Error(`${path}: ${reply.status}`);
  return reply.json();
}

/** Todas las páginas de la tienda, para que Google las encuentre. */
export default async function handler(request, response) {
  try {
    const [products, categories] = await Promise.all([get("/products/active"), get("/categories")]);
    const paths = [
      ...PAGES,
      ...categoriesWithProducts(categories, products).map((category) => catalogUrl(category.name)),
      ...products.map((product) => `/producto/${product.id}`),
    ];
    const urls = paths.map((path) => `<url><loc>${escapeHtml(siteUrl(request) + path)}</loc></url>`).join("\n");
    response.setHeader("Content-Type", "application/xml; charset=utf-8");
    response.setHeader("Cache-Control", "public, s-maxage=3600");
    response
      .status(200)
      .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
  } catch (error) {
    // Con un error Google reintenta; con un mapa incompleto olvidaría productos.
    console.error("No se pudo armar el sitemap", error);
    response.status(503).send("No disponible");
  }
}
