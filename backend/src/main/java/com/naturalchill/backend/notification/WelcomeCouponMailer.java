package com.naturalchill.backend.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import static org.springframework.web.util.HtmlUtils.htmlEscape;

/** Manda el cupón de bienvenida cuando la cuenta ya se guardó. Si falla, el código igual se ve en el panel. */
@Component
public class WelcomeCouponMailer {

    private static final Logger log = LoggerFactory.getLogger(WelcomeCouponMailer.class);

    private final StoreMailer mailer;
    private final String catalogUrl;

    public WelcomeCouponMailer(
            StoreMailer mailer,
            @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.mailer = mailer;
        this.catalogUrl = frontendUrl.replaceAll("/+$", "") + "/catalogo";
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onWelcomeCoupon(WelcomeCouponEvent event) {
        if (!mailer.isConfigured()) {
            log.warn("Cupón de bienvenida sin enviar: falta configurar MAIL_FROM y BREVO_API_KEY.");
            return;
        }
        String subject = "Tu " + event.percent() + "% de descuento - " + OrderConfirmationEmail.STORE;
        String conditions = "Vale una sola vez, en tu primera compra y comprando con este email. "
                + "Se descuenta de los productos, no del envío.";
        String text = "¡Hola " + event.firstName() + "!\n\n"
                + "Gracias por crear tu cuenta en " + OrderConfirmationEmail.STORE + ". Tenés un "
                + event.percent() + "% de descuento en tu primera compra con este cupón:\n\n"
                + event.code() + "\n\n"
                + "Escribilo al finalizar la compra. " + conditions + "\n\n"
                + catalogUrl + "\n\n"
                + OrderConfirmationEmail.STORE;
        String html = StoreMailer.page(subject, "Bienvenida", "Hola, " + event.firstName(),
                "<p style=\"margin:0 0 20px;font-size:15px;line-height:22px;color:#B8B3A7;\">Gracias por crear tu cuenta. "
                        + "Tenés un <strong style=\"color:#F3EFE6;\">" + event.percent() + "% de descuento</strong> "
                        + "en tu primera compra. Escribí este cupón al finalizarla:</p>"
                        + "<p style=\"margin:0 0 24px;padding:16px;border:1px dashed #C7A15A;border-radius:10px;text-align:center;"
                        + "font-family:'Courier New',monospace;font-size:22px;font-weight:bold;letter-spacing:2px;color:#C7A15A;\">"
                        + htmlEscape(event.code()) + "</p>"
                        + "<p style=\"margin:0 0 24px;\"><a href=\"" + htmlEscape(catalogUrl) + "\" style=\"display:inline-block;background:#C7A15A;"
                        + "color:#101511;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:10px;\">Ver productos</a></p>"
                        + "<p style=\"margin:0;font-size:13px;line-height:20px;color:#777F72;\">" + conditions + "</p>");
        try {
            mailer.send(event.email(), subject, text, html);
        } catch (Exception e) {
            log.error("No se pudo enviar el cupón de bienvenida", e);
        }
    }
}
