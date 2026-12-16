-- Paquetes de los productos a granel (por ejemplo 250 g, 500 g, 1 kg o 400 g),
-- el peso del paquete vendido en cada línea de pedido, qué productos se ofrecen
-- con sal o sin sal, y qué productos se pueden usar en "Armá tu mix".
-- En desarrollo Hibernate (ddl-auto=update) crea esto solo;
-- en producción correr este script antes de desplegar el backend.

IF OBJECT_ID('product_packs', 'U') IS NULL
    CREATE TABLE product_packs (
        id BIGINT IDENTITY(1, 1) NOT NULL PRIMARY KEY,
        product_id BIGINT NOT NULL REFERENCES products (id),
        grams INT NOT NULL,
        price NUMERIC(10, 2) NOT NULL
    );

IF COL_LENGTH('order_items', 'pack_grams') IS NULL
    ALTER TABLE order_items ADD pack_grams INT NULL;

IF COL_LENGTH('products', 'salt_choice') IS NULL
    ALTER TABLE products ADD salt_choice BIT NOT NULL DEFAULT 0;

IF COL_LENGTH('products', 'mix_ingredient') IS NULL
BEGIN
    ALTER TABLE products ADD mix_ingredient BIT NOT NULL DEFAULT 0;
    -- Hasta ahora todo producto a granel que no era un mix servía de ingrediente.
    EXEC('UPDATE products SET mix_ingredient = 1 WHERE stock_unit = ''GRAMS'' AND product_type <> ''MIX''');
END
