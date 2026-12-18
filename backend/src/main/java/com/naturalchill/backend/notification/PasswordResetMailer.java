package com.naturalchill.backend.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import static org.springframework.web.util.HtmlUtils.htmlEscape;

/**
 * Manda el link para elegir una contraseña nueva. Corre en otro hilo: la respuesta al pedido de
 * recuperación tarda lo mismo exista o no la cuenta. Envía con StoreMailer, igual que la confirmación de pedido.
 */
@Component
public class PasswordResetMailer {

    private static final Logger log = LoggerFactory.getLogger(PasswordResetMailer.class);

    private final StoreMailer mailer;
    private final String frontendUrl;

    public PasswordResetMailer(
            StoreMailer mailer,
            @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.mailer = mailer;
        this.frontendUrl = frontendUrl.replaceAll("/+$", "");
    }

    @Async
    public void send(String to, String firstName, String token, int validMinutes) {
        if (!mailer.isConfigured()) {
            log.warn("Email para recuperar la contraseña sin enviar: falta configurar MAIL_FROM y BREVO_API_KEY.");
            return;
        }
        String link = UriComponentsBuilder.fromUriString(frontendUrl + "/restablecer")
                .queryParam("token", token).build().toUriString();
        String subject = "Elegí una contraseña nueva - " + OrderConfirmationEmail.STORE;
        String text = "¡Hola " + firstName + "!\n\n"
                + "Pediste cambiar la contraseña de tu cuenta en " + OrderConfirmationEmail.STORE + ".\n"
                + "Elegí una nueva desde este link (vale por " + validMinutes + " minutos y una sola vez):\n"
                + link + "\n\n"
                + "Si no fuiste vos, ignorá este email: tu contraseña no cambia.\n\n"
                + OrderConfirmationEmail.STORE;
        String html = StoreMailer.page(subject, "Tu cuenta", "Hola, " + firstName,
                        "<p style=\"margin:0 0 24px;font-size:15px;line-height:22px;color:#B8B3A7;\">Pediste cambiar tu contraseña. "
                        + "Tocá el botón para elegir una nueva. El link vale por " + validMinutes + " minutos y se puede usar una sola vez.</p>"
                        + "<p style=\"margin:0 0 24px;\"><a href=\"" + htmlEscape(link) + "\" style=\"display:inline-block;background:#C7A15A;"
                        + "color:#101511;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:10px;\">Elegir contraseña nueva</a></p>"
                        + "<p style=\"margin:0;font-size:13px;line-height:20px;color:#777F72;\">Si no fuiste vos, ignorá este email: tu contraseña no cambia.</p>");
        try {
            mailer.send(to, subject, text, html);
        } catch (Exception e) {
            log.error("No se pudo enviar el email para recuperar la contraseña", e);
        }
    }
}
