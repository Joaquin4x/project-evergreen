# Aviso de pedido nuevo por WhatsApp

Cada pedido confirmado manda un WhatsApp a los números del admin con el código, el cliente, los
productos, el envío, el pago, el total y un enlace al panel. Usa la API oficial de WhatsApp
(Meta Cloud API). Sin configurar, no se manda nada y la tienda funciona igual.

El aviso sale después de guardar el pedido y en segundo plano: si WhatsApp falla, el pedido no se
pierde y el error queda en el log del backend (`WhatsApp rechazó el aviso...`).

## 1. Crear la app en Meta

1. Entrá a <https://developers.facebook.com>, **Mis apps → Crear app**, tipo **Empresa**, y agregá
   el producto **WhatsApp**. Te pide un portafolio comercial (Business Manager) de Natural Chill.
2. En **WhatsApp → Configuración de la API** Meta te da un **número de prueba** y su
   **Phone number ID**. Con el número de prueba podés mandar avisos a hasta 5 números que
   verifiques ahí mismo (agregá el tuyo).
3. Para usar el número del negocio en lugar del de prueba, agregalo en esa misma pantalla. Ese
   número no puede estar usándose en la app de WhatsApp del celular.

## 2. Token permanente

El token que muestra la pantalla de la API vence en 24 horas. Para producción:

1. **Configuración del negocio → Usuarios del sistema → Agregar** (rol administrador).
2. **Asignar activos**: la app, con control total.
3. **Generar token** con los permisos `whatsapp_business_messaging` y
   `whatsapp_business_management`, sin vencimiento.

Ese token es secreto: va solo como variable de entorno del servidor, nunca en el código.

## 3. Plantilla del mensaje

WhatsApp solo deja escribir primero a un número con una plantilla aprobada. En
**WhatsApp Manager → Plantillas de mensajes → Crear plantilla**:

- Categoría: **Utilidad**
- Nombre: `nuevo_pedido`
- Idioma: **Español** (`es`)
- Cuerpo (exactamente 8 variables, en este orden):

```
Nuevo pedido {{1}}
Cliente: {{2}} ({{3}})
Productos: {{4}}
Envío: {{5}}
Pago: {{6}}
Total: {{7}}
Ver en el panel: {{8}}
```

Ejemplos para la revisión: `EG-ABC12345`, `Ana Pérez`, `099 123 456`,
`2 × Miel Orgánica (400 g), 1 × Mix Clásico (500 g, sin sal)`, `Montevideo (Pocitos)`,
`Mercado Pago (pendiente de pago)`, `$1060`, `https://tienda.example/admin/pedidos`.

La aprobación suele tardar minutos. Si usás otro nombre o idioma, indicalo en las variables de abajo.

## 4. Variables de entorno del backend

| Variable | Valor |
|---|---|
| `WHATSAPP_TOKEN` | Token permanente del paso 2 |
| `WHATSAPP_PHONE_NUMBER_ID` | Phone number ID del número emisor |
| `WHATSAPP_ADMIN_NUMBERS` | Números que reciben el aviso, con código de país y sin `+`, separados por coma (ej. `59899123456,59891234567`) |
| `WHATSAPP_TEMPLATE` | Opcional, por defecto `nuevo_pedido` |
| `WHATSAPP_TEMPLATE_LANGUAGE` | Opcional, por defecto `es` |

Si falta el token, el Phone number ID o los números, no se manda ningún aviso. `app.frontend-url`
(`FRONTEND_URL`) arma el enlace al panel.

## Costo

Meta cobra cada mensaje de plantilla de utilidad según el país del destinatario (unos pocos
centavos de dólar por aviso a Uruguay). Ver <https://developers.facebook.com/docs/whatsapp/pricing>.
