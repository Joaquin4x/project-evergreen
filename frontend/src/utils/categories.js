// Utilidades para mostrar categorías en la tienda (catálogo, home y footer).

/** "Frutos secos" → "frutos-secos". Se usa en /catalogo?categoria=... */
export function categorySlug(name) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function catalogUrl(categoryName) {
  return `/catalogo?categoria=${categorySlug(categoryName)}`;
}

/**
 * Categorías que tienen al menos un producto activo, con su cantidad y su foto:
 * la elegida en el panel o, si no tiene, la del primer producto con foto.
 * Ordenadas por cantidad de productos.
 */
export function categoriesWithProducts(categories, products) {
  return categories
    .map((category) => {
      const items = products.filter((product) => product.categoryId === category.id);
      return {
        ...category,
        slug: categorySlug(category.name),
        count: items.length,
        imageUrl: category.imageUrl || items.find((product) => product.imageUrl)?.imageUrl || null,
      };
    })
    .filter((category) => category.count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "es"));
}
