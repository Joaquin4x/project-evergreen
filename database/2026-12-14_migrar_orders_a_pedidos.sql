/*
  Migración: adapta la tabla `orders` (esquema creado a mano) al módulo de pedidos.
  Fecha: 2026-12-14 · Rama: feature/pedidos

  Antes:
    orders(id, user_id NOT NULL, address_id NOT NULL, created_at, status, total)
    order_details(id, order_id, product_id, quantity, unit_price, subtotal)  -- vacía
  Después:
    - user_id y address_id pasan a admitir NULL (se puede comprar sin cuenta;
      la dirección de envío se guarda como texto en el pedido).
    - Columnas nuevas: code, customer_*, shipping_method, shipping_cost,
      payment_method, paid, subtotal.
    - El estado por defecto 'PENDING' se elimina: el backend siempre fija el estado.
    - order_details se elimina (vacía; la reemplaza order_items).
    - El pedido histórico (PENDING) se adapta: pasa a CONFIRMED con un registro
      en order_status_changes que conserva el estado original.

  Ya existían (creadas por Hibernate, vacías): order_items, order_status_changes,
  y las columnas notes, shipping_address, shipping_city, updated_at.

  Se ejecuta en una única transacción y un solo lote: si algo falla, no se aplica nada.
  Ejecutar con: sqlcmd -b -d natural_chill -i este_archivo.sql
*/

SET XACT_ABORT ON;
SET NOCOUNT ON;
BEGIN TRANSACTION;

-- Seguridad: no seguir si order_details tiene datos.
IF EXISTS (SELECT 1 FROM order_details)
    THROW 50001, 'order_details tiene datos: revisar antes de migrar.', 1;

-- 1. Cliente y dirección opcionales
ALTER TABLE orders ALTER COLUMN user_id bigint NULL;
ALTER TABLE orders ALTER COLUMN address_id bigint NULL;

-- 2. Columnas nuevas (NULL primero, se completan y luego se vuelven NOT NULL)
ALTER TABLE orders ADD
    code            varchar(20)    NULL,
    customer_name   varchar(150)   NULL,
    customer_phone  varchar(30)    NULL,
    customer_email  varchar(150)   NULL,
    shipping_method varchar(30)    NULL,
    shipping_cost   numeric(10, 2) NULL,
    payment_method  varchar(30)    NULL,
    paid            bit            NULL,
    subtotal        numeric(10, 2) NULL;

-- 3. Completar los pedidos existentes con los datos de su usuario y dirección
--    (SQL dinámico: las columnas se acaban de crear en este mismo lote)
EXEC (N'
UPDATE o SET
    code            = CONCAT(''EG-OLD'', RIGHT(CONCAT(''00000'', o.id), 5)),
    customer_name   = COALESCE(NULLIF(LTRIM(RTRIM(CONCAT(u.first_name, '' '', u.last_name))), ''''), ''Sin dato''),
    customer_phone  = ''Sin dato'',
    customer_email  = COALESCE(u.email, ''sin-dato@natural-chill.local''),
    shipping_method = ''MONTEVIDEO'',
    shipping_cost   = 0,
    payment_method  = ''BANK_TRANSFER'',
    paid            = 0,
    subtotal        = o.total,
    shipping_address = COALESCE(o.shipping_address,
        CONCAT(a.street, '' '', a.door_number, CASE WHEN a.apartment IS NULL THEN '''' ELSE CONCAT('' / '', a.apartment) END)),
    shipping_city   = COALESCE(o.shipping_city, a.city),
    updated_at      = COALESCE(o.updated_at, o.created_at)
FROM orders o
LEFT JOIN users u ON u.id = o.user_id
LEFT JOIN addresses a ON a.id = o.address_id;
');

-- 4. Historial: conservar el estado original y pasarlo al nuevo ciclo
INSERT INTO order_status_changes (order_id, status, note, changed_at)
SELECT id, 'CONFIRMED',
       CONCAT('Migrado del esquema anterior (estado original: ', status, ').'),
       created_at
FROM orders
WHERE status = 'PENDING';

UPDATE orders SET status = 'CONFIRMED' WHERE status = 'PENDING';

-- 5. Volver obligatorias las columnas nuevas
ALTER TABLE orders ALTER COLUMN code            varchar(20)    NOT NULL;
ALTER TABLE orders ALTER COLUMN customer_name   varchar(150)   NOT NULL;
ALTER TABLE orders ALTER COLUMN customer_phone  varchar(30)    NOT NULL;
ALTER TABLE orders ALTER COLUMN customer_email  varchar(150)   NOT NULL;
ALTER TABLE orders ALTER COLUMN shipping_method varchar(30)    NOT NULL;
ALTER TABLE orders ALTER COLUMN shipping_cost   numeric(10, 2) NOT NULL;
ALTER TABLE orders ALTER COLUMN payment_method  varchar(30)    NOT NULL;
ALTER TABLE orders ALTER COLUMN paid            bit            NOT NULL;
ALTER TABLE orders ALTER COLUMN subtotal        numeric(10, 2) NOT NULL;

EXEC (N'ALTER TABLE orders ADD CONSTRAINT uk_orders_code UNIQUE (code)');

-- 6. Quitar el estado por defecto 'PENDING' (no existe en el nuevo ciclo)
DECLARE @df sysname = (
    SELECT dc.name
    FROM sys.default_constraints dc
    JOIN sys.columns c ON c.object_id = dc.parent_object_id AND c.column_id = dc.parent_column_id
    WHERE dc.parent_object_id = OBJECT_ID('orders') AND c.name = 'status');
IF @df IS NOT NULL
    EXEC ('ALTER TABLE orders DROP CONSTRAINT ' + @df);

-- 7. order_details queda reemplazada por order_items
DROP TABLE order_details;

COMMIT TRANSACTION;
