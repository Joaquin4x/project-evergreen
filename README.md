# 🌿 Natural Chill

[![CI](https://github.com/Joaquin4x/project-evergreen/actions/workflows/ci.yml/badge.svg)](https://github.com/Joaquin4x/project-evergreen/actions/workflows/ci.yml)

Tienda online de frutos secos, semillas y granola, en producción en Uruguay.

**[Ver la tienda →](https://natural-chill.vercel.app)**

![Inicio de la tienda](docs/capturas/inicio.jpg)

## Qué hace

**Tienda**
- Catálogo por categorías, con venta por paquete o por peso.
- "Armá tu mix": el cliente combina ingredientes hasta 500 g, con reglas de proporción y precio al instante.
- Compra con o sin cuenta, cupones, costo de envío por zona y envío gratis desde un monto.
- Pago con Mercado Pago o transferencia, y seguimiento del pedido por código.

**Panel de administración**
- Pedidos con cambio de estado, ventas hechas fuera de la web y devoluciones.
- Productos, categorías, fotos, cupones, costos de envío y datos del negocio.
- Historial de stock, avisos de stock bajo y tablero con ventas y ganancia.

| Catálogo | Armá tu mix |
|---|---|
| ![Catálogo](docs/capturas/catalogo.jpg) | ![Armá tu mix](docs/capturas/armar-mix.jpg) |

## Tecnologías

| Parte | Tecnologías | Dónde corre |
|---|---|---|
| Frontend | React 19, Vite, Tailwind CSS, React Router, Axios | Vercel |
| Backend | Java 21, Spring Boot 4, Spring Security, JPA | Railway (Docker) |
| Base de datos | PostgreSQL en producción, SQL Server en desarrollo | Railway |
| Servicios | Mercado Pago, Brevo (emails), WhatsApp Cloud API (opcional) | |

```mermaid
flowchart LR
    C[Cliente] --> F[React en Vercel]
    F -->|API REST + JWT| B[Spring Boot en Railway]
    B --> D[(PostgreSQL)]
    B <-->|pagos y avisos| M[Mercado Pago]
    B --> E[Brevo]
```

## Decisiones técnicas

- **El servidor decide los precios.** El navegador manda qué se compra; el backend calcula precios, descuentos y envío. Si el total cambió mientras el cliente compraba, le pide que lo revise.
- **Dos compras simultáneas no venden la misma unidad.** Los productos se bloquean en la base antes de mirar y descontar el stock ([`OrderService`](backend/src/main/java/com/naturalchill/backend/service/OrderService.java)).
- **Un pago solo vale si Mercado Pago lo confirma.** El aviso que llega no se toma como cierto: se consulta el pago en su API y se comprueban pedido, moneda e importe. También se detectan cobros dobles, devoluciones y contracargos ([`MercadoPagoService`](backend/src/main/java/com/naturalchill/backend/payment/MercadoPagoService.java)).
- **Reintentar no duplica pedidos.** Cada intento de compra lleva un identificador, y repetirlo devuelve el mismo pedido.
- **Los emails no frenan la compra.** Se envían después de guardar el pedido; si el correo falla, el pedido queda igual.
- **Acceso.** Contraseñas con BCrypt, roles, límite de intentos por IP y recuperación con un enlace de un solo uso, del que la base guarda solo el hash.

## Estructura

```
backend/    API en Spring Boot
frontend/   Tienda y panel en React; en api/, funciones de Vercel para sitemap y vistas previas
database/   Migraciones y carga del catálogo
docs/       Puesta en producción, emails y avisos por WhatsApp
```

## Ejecutarlo en tu máquina

Requisitos: JDK 21, Node 22 y una base SQL Server o PostgreSQL vacía.

**Backend.** Copiá `backend/src/main/resources/application-local.properties.example` como `application-local.properties` en la misma carpeta y completá los datos de la base, `JWT_SECRET` y la cuenta de administrador. Con PostgreSQL, agregá también `DB_URL=jdbc:postgresql://localhost:5432/tu_base`.

```bash
cd backend
sh ./mvnw spring-boot:run     # en Windows: mvnw.cmd spring-boot:run
```

Las tablas se crean solas en el primer arranque. La base empieza sin productos, y se cargan desde el panel.

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

La tienda abre en <http://localhost:5173> y el panel en <http://localhost:5173/admin>.

## Tests

```bash
cd backend
sh ./mvnw test                # en Windows: mvnw.cmd test
```

Cubren pagos, stock, cupones, envíos, costos, reglas de las mezclas y límites de intentos. Usan la misma configuración de base que la aplicación. GitHub Actions los corre en cada pull request, junto con el lint y el build del frontend.

## Autor

Joaquín García · [LinkedIn](https://www.linkedin.com/in/joaquin-garcia-dev) · [GitHub](https://github.com/Joaquin4x)
