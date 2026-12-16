# Puesta en producción (Railway + Vercel)

| Parte | Dónde | Por qué |
|---|---|---|
| Tienda y panel (`frontend/`) | **Vercel** | Gratis para un sitio como este; ya tiene `vercel.json`. |
| API (`backend/`) | **Railway** (con `backend/Dockerfile`) | Siempre encendida: la tienda responde al instante y los avisos de Mercado Pago llegan a cualquier hora. Se vuelve a publicar sola con cada push. |
| Base de datos | **PostgreSQL en Railway** | En el mismo proyecto que la API, conectada por la red interna. |

Costo: plan **Hobby** de Railway, unos **5 USD por mes** (incluye 5 USD de uso, que alcanzan para
esta tienda). Vercel: gratis.

En tu máquina la API sigue usando SQL Server; el driver se elige solo según `DB_URL`.
La guía anterior para Azure está en `docs/puesta-en-produccion-azure.md`.

> **Contraseñas y claves**: se cargan solo en las variables de Railway y Vercel. Nunca en el código,
> en archivos del repo ni en el chat.

---

## 1. Railway: base y API

### 1.1 Proyecto y base

1. Entrá a <https://railway.com> con tu cuenta de GitHub y activá el plan **Hobby**.
2. **New Project → Deploy from GitHub repo** → elegí `project-evergreen`.
   Se crea un servicio para la API (el primer intento puede fallar: todavía no tiene configuración).
3. En el mismo proyecto: **Create → Database → PostgreSQL**. El servicio se llama `Postgres`.

### 1.2 Servicio de la API

En el servicio del repo, **Settings**:

- **Source → Root Directory**: `/backend` (ahí está el `Dockerfile`, que Railway usa solo).
- **Source → Branch**: `main` (cuando el PR de pedidos esté mergeado; hasta entonces, `feature/pedidos`).
- **Deploy → Healthcheck Path**: `/api/products/active`.
- **Networking → Generate Domain** (puerto `8080`). Esa es la URL pública de la API, por ejemplo
  `https://naturalchill-api.up.railway.app`.

### 1.3 Variables de la API

En **Variables → Raw Editor**. Las tres primeras toman los datos de la base sola, sin copiar contraseñas:

```
DB_URL=jdbc:postgresql://${{Postgres.PGHOST}}:${{Postgres.PGPORT}}/${{Postgres.PGDATABASE}}
DB_USERNAME=${{Postgres.PGUSER}}
DB_PASSWORD=${{Postgres.PGPASSWORD}}
JWT_SECRET=
ADMIN_EMAIL=
ADMIN_PASSWORD=
FRONTEND_URL=
BACKEND_PUBLIC_URL=
MERCADOPAGO_ACCESS_TOKEN=
```

| Variable | Valor |
|---|---|
| `JWT_SECRET` | Uno nuevo, largo y al azar (por ejemplo `openssl rand -base64 48`), distinto del local |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Tu cuenta de admin de producción: se crea sola en el primer arranque |
| `FRONTEND_URL` | La URL de la tienda en Vercel (paso 2) o tu dominio, por ejemplo `https://www.naturalchill.com.uy` |
| `CORS_ALLOWED_ORIGINS` | Opcional: otras URL de la tienda, separadas por coma (la de Vercel si usás dominio propio) |
| `BACKEND_PUBLIC_URL` | La URL de la API del paso 1.2 |
| `MERCADOPAGO_ACCESS_TOKEN` | El Access Token **de producción** |
| `MAIL_*` | Opcional, ver `docs/email-confirmacion-pedido.md` |
| `WHATSAPP_*` | Opcional, ver `docs/aviso-pedidos-whatsapp.md` |

`PORT` lo pone Railway. `DDL_AUTO` queda en `update`: en el primer arranque la API crea todas las tablas.

Guardá: Railway vuelve a publicar. Comprobá que `https://<tu-api>.up.railway.app/api/products/active`
responde `[]` (todavía sin productos). Si falla, mirá **Deployments → View logs**.

### 1.4 Cargar el catálogo (una sola vez)

`database/catalogo_postgres.sql` tiene las categorías, los productos, los paquetes y la composición
de los mixes, exportados de la copia limpia de la base local (`natural_chill_prod`, con stock en 0 y
sin usuarios ni pedidos). Si cambiaste el catálogo local, regeneralo antes:

```powershell
python database/exportar_catalogo_postgres.py natural_chill_prod database/catalogo_postgres.sql
```

Para cargarlo, en el servicio **Postgres → Variables**, copiá `DATABASE_PUBLIC_URL` y, en una terminal
en la raíz del repo (con el backend compilado al menos una vez, para tener el driver):

```powershell
$env:DATABASE_URL = Read-Host "Pegá DATABASE_PUBLIC_URL"
java -cp "$env:USERPROFILE\.m2\repository\org\postgresql\postgresql\42.7.11\postgresql-42.7.11.jar" database/CargarSql.java database/catalogo_postgres.sql
Remove-Item Env:DATABASE_URL
```

Corre todo en una transacción: o se carga entero o no se carga nada. No lo corras dos veces
(fallaría por ids repetidos, sin romper nada).

---

## 2. Tienda (Vercel)

1. En <https://vercel.com>, con tu GitHub: **Add New → Project** → `project-evergreen`.
2. **Root Directory**: `frontend`. Vercel detecta Vite (build `npm run build`, salida `dist`).
3. **Environment Variables**: `VITE_API_URL` = `https://<tu-api>.up.railway.app/api`.
4. **Deploy**. Copiá la URL que te da (por ejemplo `https://naturalchill.vercel.app`) y ponela en
   `FRONTEND_URL` de Railway (paso 1.3).
5. Dominio propio: **Settings → Domains** en Vercel, seguí las instrucciones de DNS y actualizá
   `FRONTEND_URL` (y dejá la de Vercel en `CORS_ALLOWED_ORIGINS`).

Si cambiás `VITE_API_URL`, hay que volver a desplegar en Vercel (se lee al compilar).

---

## 3. Antes de abrir la tienda

- [ ] Entrá a `/admin/login` con `ADMIN_EMAIL` y `ADMIN_PASSWORD`.
- [ ] **Cargá el stock real** de cada producto en `/admin/productos` (el catálogo llega con stock 0).
- [ ] Revisá precios, fotos y los productos destacados de la home (hay 3 de 4).
- [ ] Hacé una compra real chica con Mercado Pago y otra por transferencia, desde el celular:
      el pedido aparece en el panel, Mercado Pago lo marca como pagado y (si están configurados)
      llegan el email al cliente y el WhatsApp al admin. Después cancelalas desde el panel.
- [ ] En Mercado Pago no hay que configurar nada más: cada cobro le indica la URL de avisos
      (`BACKEND_PUBLIC_URL/api/payments/mercadopago/webhook`).
- [ ] En Railway, **Postgres → Backups**: activá las copias automáticas.

## 4. Cambios futuros

- **Código**: cada push a la rama configurada vuelve a publicar la API (Railway) y la tienda (Vercel).
- **Base**: `ddl-auto=update` agrega tablas y columnas nuevas solo. Lo que no puede hacer (por ejemplo
  una columna obligatoria en una tabla con datos) va como script para PostgreSQL en `database/` y se
  corre con `CargarSql.java` **antes** de publicar la nueva versión de la API.
