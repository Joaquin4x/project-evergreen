package com.naturalchill.backend.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import static org.springframework.web.util.HtmlUtils.htmlEscape;

/** Avisa por email a la tienda (STORE_ALERT_EMAIL, o MAIL_REPLY_TO) de un cobro para resolver a mano. */
@Component
public class PaymentAlertMailer {

    private static final Logger log = LoggerFactory.getLogger(PaymentAlertMailer.class);

    private final StoreMailer mailer;
    private final String to;
    private final String panel;

    public PaymentAlertMailer(
            StoreMailer mailer,
            @Value("${app.mail.alerts-to:}") String to,
            @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.mailer = mailer;
        this.to = to == null ? "" : to.trim();
        this.panel = frontendUrl.replaceAll("/+$", "") + "/admin/pedidos";
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onPaymentAlert(PaymentAlertEvent event) {
        if (to.isEmpty() || !mailer.isConfigured()) {
            return;
        }
        String subject = "Revisar un cobro del pedido " + event.orderCode();
        String html = StoreMailer.page(subject, "Cobros", "Pedido " + event.orderCode(),
                "<p style=\"margin:0 0 24px;font-size:15px;line-height:22px;color:#F3EFE6;\">" + htmlEscape(event.message()) + "</p>"
                        + "<p style=\"margin:0;\"><a href=\"" + htmlEscape(panel) + "\" style=\"display:inline-block;background:#C7A15A;"
                        + "color:#101511;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:10px;\">Ver en el panel</a></p>");
        try {
            mailer.send(to, subject, event.message() + "\n\nVer en el panel: " + panel, html);
        } catch (Exception e) {
            log.error("No se pudo avisar del cobro para revisar del pedido {}", event.orderCode(), e);
        }
    }
}
