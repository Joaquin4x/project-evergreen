# Email de confirmación al cliente

Cada pedido confirmado le manda al cliente un email con el código, el enlace para seguir el pedido,
los productos, el subtotal, el envío y el total, los datos de entrega y cómo pagar (los datos de la
transferencia si eligió transferencia). Sin configurar, no se manda nada y la tienda funciona igual.

El email sale después de guardar el pedido y en segundo plano: si el correo falla, el pedido no se
pierde y el error queda en el log del backend (`No se pudo enviar el email de confirmación...`).

## Variables de entorno del backend

| Variable | Valor |
|---|---|
| `MAIL_HOST` | Servidor SMTP (sin esto no se envía nada) |
| `MAIL_PORT` | Puerto, normalmente `587` |
| `MAIL_USERNAME` | Usuario del servidor SMTP |
| `MAIL_PASSWORD` | Contraseña o clave SMTP (secreta: solo en el servidor) |
| `MAIL_FROM` | Remitente que ve el cliente, por ejemplo `Natural Chill <pedidos@naturalchill.com.uy>` |
| `MAIL_REPLY_TO` | Opcional: adónde llegan las respuestas del cliente |

`FRONTEND_URL` arma el enlace "Seguir mi pedido", así que tiene que ser la URL pública de la tienda.

## Opción A: Gmail (para empezar)

1. En la cuenta de Google, activá la **verificación en 2 pasos**.
2. Entrá a <https://myaccount.google.com/apppasswords> y creá una **contraseña de aplicación**
   (16 letras).
3. `MAIL_HOST=smtp.gmail.com`, `MAIL_PORT=587`, `MAIL_USERNAME=` la cuenta de Gmail,
   `MAIL_PASSWORD=` la contraseña de aplicación, `MAIL_FROM=Natural Chill <la-cuenta@gmail.com>`.

Gmail manda hasta unos 500 emails por día y el remitente tiene que ser esa misma cuenta.

## Opción B: un servicio de envío (recomendado con dominio propio)

Brevo, Resend, Amazon SES o el correo de tu hosting dan un servidor SMTP. Con un dominio propio
(por ejemplo `pedidos@naturalchill.com.uy`), configurá en el DNS los registros **SPF** y **DKIM**
que te indique el servicio, así los emails no caen en spam.

Ejemplo con Brevo (300 emails por día gratis): `MAIL_HOST=smtp-relay.brevo.com`, `MAIL_PORT=587`,
`MAIL_USERNAME` y `MAIL_PASSWORD` de **SMTP & API → SMTP**, y un remitente verificado en Brevo.

## Probar

Hacé un pedido con tu propio email desde la tienda: el email llega en unos segundos. Si no llega,
revisá spam y el log del backend.

## Cambiar el texto

El contenido está en
`backend/src/main/java/com/naturalchill/backend/notification/OrderConfirmationEmail.java`,
incluidos los datos de la transferencia y el WhatsApp de contacto.
