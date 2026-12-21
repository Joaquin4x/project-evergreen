import { listPrice } from "../src/utils/productUnits.js";
import { API_URL, escapeHtml, shareImage, siteUrl } from "./_shared.js";

/**
 * Lo que leen WhatsApp, Facebook, etc. al compartir un producto: no ejecutan JavaScript, así que no
 * ven la página real. vercel.json manda acá solo a esos lectores; los clientes nunca pasan por esto.
 */
export default async function handler(request, response) {
  const site = siteUrl(request);
  const { id } = request.query;
  let product = null;
  if (/^\d+$/.test(id)) {
    try {
      const reply = await fetch(`${API_URL}/products/${id}`, { signal: AbortSignal.timeout(8000) });
      if (reply.ok) product = await reply.json();
    } catch (error) {
      console.error("Sin datos del producto", id, error);
    }
  }

  let title = "Natural Chill · Frutos secos, semillas y granola";
  let description = "Frutos secos, semillas, granola y mixes con envío a todo Uruguay.";
  if (product?.active) {
    const { amount, unit, from } = listPrice(product);
    const price = `${from ? "Desde " : ""}$${Number(amount).toLocaleString("es-UY")}${unit ? ` (${unit})` : ""}`;
    title = `${product.name} · Natural Chill`;
    description = product.description ? `${price}. ${product.description}` : `${price}. Envíos a todo Uruguay.`;
  }

  const tag = (property, content) => `<meta property="${property}" content="${escapeHtml(content)}">`;
  response.setHeader("Content-Type", "text/html; charset=utf-8");
  // Corto si falló: que un corte no deje la vista previa genérica guardada.
  response.setHeader("Cache-Control", `public, s-maxage=${product ? 600 : 10}`);
  response.status(200).send(`<!doctype html>
<html lang="es-UY" prefix="og: https://ogp.me/ns#"><head><meta charset="utf-8">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
${tag("og:type", "website")}
${tag("og:site_name", "Natural Chill")}
${tag("og:locale", "es_UY")}
${tag("og:title", title)}
${tag("og:description", description)}
${tag("og:image", shareImage(product?.active ? product.imageUrl : null, site))}
${tag("og:url", `${site}/producto/${encodeURIComponent(id)}`)}
<meta name="twitter:card" content="summary_large_image">
</head><body><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p></body></html>`);
}
