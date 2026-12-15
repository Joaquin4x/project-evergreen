-- Limpia una COPIA de la base local para usarla como base de producción.
-- Se ejecuta conectado a la copia (por ejemplo natural_chill_prod), nunca a la base de trabajo.
--
-- Deja: categorías, productos, paquetes y precios, fotos, destacados y recetas de mixes.
-- Quita: usuarios de prueba (el admin real lo crea el backend al arrancar con ADMIN_EMAIL y
-- ADMIN_PASSWORD), sus direcciones, todos los pedidos y mezclas de prueba, y el diagrama.
-- Pone el stock en 0: cargá el stock real desde el panel antes de abrir la tienda.

SET XACT_ABORT ON;
SET NOCOUNT ON;
SET QUOTED_IDENTIFIER ON;  -- lo exige el índice filtrado de users (sqlcmd lo trae apagado)

IF DB_NAME() = 'natural_chill'
    THROW 50001, 'Esto borra usuarios y pedidos: ejecutalo sobre la copia, no sobre natural_chill.', 1;

BEGIN TRANSACTION;

DELETE FROM order_status_changes;
DELETE FROM order_items;
DELETE FROM custom_mix_components;
DELETE FROM custom_mixes;
DELETE FROM orders;
DELETE FROM users;      -- antes que addresses: users.address_id apunta a addresses
DELETE FROM addresses;

UPDATE products SET stock = 0;

IF OBJECT_ID('dbo.sysdiagrams') IS NOT NULL
    DROP TABLE dbo.sysdiagrams;

COMMIT TRANSACTION;

SELECT
    (SELECT COUNT(*) FROM users)      AS usuarios,
    (SELECT COUNT(*) FROM orders)     AS pedidos,
    (SELECT COUNT(*) FROM categories) AS categorias,
    (SELECT COUNT(*) FROM products WHERE active = 1) AS productos_a_la_venta,
    (SELECT COUNT(*) FROM product_packs) AS paquetes,
    (SELECT SUM(stock) FROM products) AS stock_total;
