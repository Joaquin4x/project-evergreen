/*
  Migración: los destacados y las categorías de la home se eligen desde el panel.
  Fecha: 2026-12-15 · Rama: feature/pedidos

  Columnas nuevas:
    products.featured        bit NOT NULL DEFAULT 0  -- "Elegidos por nuestros clientes" (máx. 4)
    categories.show_on_home  bit NOT NULL DEFAULT 0  -- sección "Categorías" (máx. 3)
    categories.description   varchar(160) NULL      -- frase de la tarjeta
    categories.image_url     varchar(255) NULL      -- foto de la tarjeta

  Valores iniciales (solo si todavía no se eligió nada), para que la home se vea
  igual que antes de este cambio:
    - Destacados: hasta 4 productos activos con stock y foto, primero los MIX,
      después por nombre.
    - Categorías: las 3 con más productos activos, con las frases que antes
      estaban escritas en el código.

  Se puede ejecutar más de una vez. Si Hibernate (ddl-auto=update) ya creó las
  columnas, solo completa los valores.
  Ejecutar con: sqlcmd -b -d natural_chill -i este_archivo.sql
*/

SET XACT_ABORT ON;
SET NOCOUNT ON;

IF COL_LENGTH('products', 'featured') IS NULL
    ALTER TABLE products ADD featured bit NOT NULL CONSTRAINT DF_products_featured DEFAULT 0;
IF COL_LENGTH('categories', 'show_on_home') IS NULL
    ALTER TABLE categories ADD show_on_home bit NOT NULL CONSTRAINT DF_categories_show_on_home DEFAULT 0;
IF COL_LENGTH('categories', 'description') IS NULL
    ALTER TABLE categories ADD description varchar(160) NULL;
IF COL_LENGTH('categories', 'image_url') IS NULL
    ALTER TABLE categories ADD image_url varchar(255) NULL;
GO

SET XACT_ABORT ON;
SET NOCOUNT ON;
BEGIN TRANSACTION;

-- Si Hibernate creó las columnas como NULL, se completan.
UPDATE products SET featured = 0 WHERE featured IS NULL;
UPDATE categories SET show_on_home = 0 WHERE show_on_home IS NULL;

IF NOT EXISTS (SELECT 1 FROM products WHERE featured = 1)
BEGIN
    UPDATE p SET featured = 1
    FROM products p
    WHERE p.id IN (
        SELECT TOP (4) id
        FROM products
        WHERE active = 1 AND stock > 0 AND image_url IS NOT NULL AND image_url <> ''
        ORDER BY CASE WHEN product_type = 'MIX' THEN 0 ELSE 1 END, name
    );
END

IF NOT EXISTS (SELECT 1 FROM categories WHERE show_on_home = 1)
BEGIN
    UPDATE c SET show_on_home = 1
    FROM categories c
    WHERE c.id IN (
        SELECT TOP (3) c2.id
        FROM categories c2
        JOIN products p ON p.category_id = c2.id AND p.active = 1
        GROUP BY c2.id, c2.name
        ORDER BY COUNT(*) DESC, c2.name
    );
END

-- Frases que antes estaban fijas en el código (solo donde no hay una).
UPDATE categories SET description = N'Naturales, tostados y salados.'
WHERE description IS NULL AND name = N'Frutos secos';
UPDATE categories SET description = N'El snack que se adapta a vos.'
WHERE description IS NULL AND name = N'Mixes';
UPDATE categories SET description = N'Para tu desayuno y bienestar.'
WHERE description IS NULL AND name IN (N'Granola', N'Semillas');

COMMIT TRANSACTION;

SELECT id, name, featured FROM products WHERE featured = 1;
SELECT id, name, show_on_home, description FROM categories;
