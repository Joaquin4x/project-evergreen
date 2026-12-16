# Puesta en producción en Azure (alternativa)

> La guía vigente es `docs/puesta-en-produccion.md` (Railway + Vercel, con PostgreSQL). Esta queda como
> alternativa si algún día se usa Azure con SQL Server.

| Parte | Dónde | Por qué |
|---|---|---|
| Tienda y panel (`frontend/`) | **Vercel** | Ya tiene `vercel.json`; gratis para un sitio como este. |
| API (`backend/`) | **Azure App Service** (Linux, Java 21) | Misma nube y región que la base; con el plan B1 queda siempre encendida (los avisos de Mercado Pago llegan a cualquier hora). El `Dockerfile` sirve también para Railway, Render o Azure Container Apps. |
| Base de datos | **Azure SQL Database** | Es SQL Server, igual que en local: no hay que adaptar nada. Tiene una oferta gratuita para bases chicas. |

Usá la misma región para la API y la base (por ejemplo *Brazil South* o *East US 2*).

---

## 1. Base de datos

### 1.1 Crear la base en Azure

1. En <https://portal.azure.com>: **Crear un recurso → Azure SQL → Base de datos SQL**.
2. Si aparece **"Aplicar oferta"** (Free offer), activala.
3. **Servidor → Crear nuevo**: nombre (por ejemplo `naturalchill-sql`), región, autenticación
   **SQL**, un usuario administrador y una contraseña fuerte. Guardalos en un gestor de contraseñas.
4. Nombre de la base: `natural_chill`.
5. **Redes**: acceso por punto de conexión público, **Permitir que los servicios de Azure accedan**:
   Sí, y **Agregar la IP del cliente actual**: Sí (para copiar la base desde tu PC).

### 1.2 Preparar la copia de tu base local

En tu PC, con **SQL Server Management Studio** (SSMS) conectado a `localhost` con autenticación de
Windows:

1. Clic derecho en `natural_chill` → **Tareas → Copia de seguridad**: tipo **Completa**, marcá
   **Copia de seguridad de solo copia**, destino `natural_chill_para_prod.bak`.
2. Clic derecho en **Bases de datos → Restaurar base de datos**: dispositivo, ese `.bak`, y en
   **Destino** escribí `natural_chill_prod` (en **Archivos**, marcá *Reubicar todos los archivos*).
3. Abrí `database/preparar_copia_produccion.sql`, elegí la base **`natural_chill_prod`** arriba a la
   izquierda y ejecutalo. Borra usuarios, pedidos y mezclas de prueba y pone el stock en 0. Si por
   error lo corrés sobre `natural_chill`, se niega y no toca nada.

El resultado debe mostrar 0 usuarios, 0 pedidos, 7 categorías, 26 productos a la venta, 66 paquetes
y stock 0.

> Ya hay una copia preparada así en tu SQL Server local: `natural_chill_prod` (15/12/2026). Si no
> cambiaste el catálogo desde entonces, podés saltar al paso 1.3.

### 1.3 Subirla a Azure

En SSMS: clic derecho en `natural_chill_prod` → **Tareas → Implementar base de datos en Microsoft
Azure SQL Database**. Conectate al servidor `naturalchill-sql.database.windows.net` con el usuario
del paso 1.1, nombre de la base `natural_chill`, y elegí la edición que creaste.

> Si en el paso 1.1 ya creaste una base `natural_chill` vacía, borrala antes o poné otro nombre:
> el asistente crea la base.

### 1.4 Usuario para la API

No uses el administrador del servidor en la API. Conectado a la base `natural_chill` de Azure:

```sql
CREATE USER naturalchill_app WITH PASSWORD = '<contraseña larga y aleatoria>';
ALTER ROLE db_datareader ADD MEMBER naturalchill_app;
ALTER ROLE db_datawriter ADD MEMBER naturalchill_app;
ALTER ROLE db_ddladmin  ADD MEMBER naturalchill_app;  -- para que Hibernate agregue columnas nuevas
```

---

## 2. API (backend)

### 2.1 Crear el App Service

**Crear un recurso → Aplicación web**: publicar **Código**, pila **Java 21**, servidor **Java SE**,
sistema **Linux**, misma región, plan **B1** (o superior). En **Configuración → General**:
**Siempre activo**: Activado, **Solo HTTPS**: Activado.

### 2.2 Variables de entorno

En **Configuración → Variables de entorno**. Ninguna va en el código ni en el chat.

| Variable | Valor |
|---|---|
| `DB_URL` | `jdbc:sqlserver://naturalchill-sql.database.windows.net:1433;database=natural_chill;encrypt=true;trustServerCertificate=false;loginTimeout=30` |
| `DB_USERNAME` / `DB_PASSWORD` | El usuario `naturalchill_app` del paso 1.4 |
| `JWT_SECRET` | Uno nuevo, distinto del local: `openssl rand -base64 48` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Tu cuenta de admin real (se crea al primer arranque, porque la base copiada no tiene usuarios) |
| `FRONTEND_URL` | La URL pública de la tienda, por ejemplo `https://www.naturalchill.com.uy` |
| `CORS_ALLOWED_ORIGINS` | Opcional: otras URL de la tienda, separadas por coma (por ejemplo la versión sin `www` o la de Vercel) |
| `BACKEND_PUBLIC_URL` | La URL de esta API, por ejemplo `https://naturalchill-api.azurewebsites.net` |
| `MERCADOPAGO_ACCESS_TOKEN` | El Access Token **de producción** |
| `MAIL_*` | Ver `docs/email-confirmacion-pedido.md` (opcional) |
| `WHATSAPP_*` | Ver `docs/aviso-pedidos-whatsapp.md` (opcional) |

`PORT` lo pone Azure. `DDL_AUTO` queda en `update` (por defecto).

### 2.3 Publicar

Desde `backend/` (el `.jar` no incluye `application-local.properties`):

```powershell
./mvnw -DskipTests package
az login
az webapp deploy --resource-group <grupo> --name <app> --src-path target/backend-0.0.1-SNAPSHOT.jar --type jar
```

También se puede con la extensión *Azure App Service* de VS Code (clic derecho en el `.jar` →
*Deploy to Web App*).

Comprobá que responde: `https://<app>.azurewebsites.net/api/products/active` devuelve los productos.
Si falla, mirá **Supervisión → Secuencia de registro**.

### Alternativa: Docker

`backend/Dockerfile` compila y corre la API. En Railway, Render o Azure Container Apps apuntá el
servicio a la carpeta `backend/` y cargá las mismas variables. Evitá planes que "duermen" la API
cuando no hay visitas: el primer cliente esperaría casi un minuto y se pueden perder avisos de pago.

---

## 3. Tienda (Vercel)

1. En <https://vercel.com>: **Add New → Project**, importá el repositorio de GitHub.
2. **Root Directory**: `frontend`. Vercel detecta Vite (build `npm run build`, salida `dist`).
3. **Environment Variables**: `VITE_API_URL` = `https://<app>.azurewebsites.net/api`.
4. **Deploy**. Después, en **Settings → Domains**, agregá tu dominio y seguí las instrucciones de DNS.

Si cambiás `VITE_API_URL`, hay que volver a desplegar (se lee al compilar).

---

## 4. Antes de abrir la tienda

- [ ] Entrá a `/admin/login` con `ADMIN_EMAIL` y `ADMIN_PASSWORD`.
- [ ] **Cargá el stock real** de cada producto en `/admin/productos` (la copia quedó en 0).
- [ ] Revisá precios, fotos y los productos destacados de la home (hay 3 de 4).
- [ ] Hacé una compra real chica con Mercado Pago y otra por transferencia, desde el celular:
      el pedido aparece en el panel, Mercado Pago lo marca como pagado y (si están configurados)
      llegan el email al cliente y el WhatsApp al admin. Después cancelalas desde el panel.
- [ ] En Mercado Pago no hay que configurar nada más: cada cobro le indica la URL de avisos
      (`BACKEND_PUBLIC_URL/api/payments/mercadopago/webhook`).

## 5. Cambios futuros en la base

`ddl-auto=update` agrega tablas y columnas nuevas solo. Lo que no puede hacer (por ejemplo una columna
obligatoria en una tabla con datos) va como script en `database/`, y se ejecuta en producción **antes**
de publicar la nueva versión de la API. Los scripts que ya están en `database/` vienen aplicados en
la copia de tu base local: no hace falta correrlos.
