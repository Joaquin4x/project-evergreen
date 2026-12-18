package com.naturalchill.backend.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.util.HtmlUtils;

import java.util.stream.Collectors;

/**
 * Avisa por email a la tienda (STORE_ALERT_EMAIL, o MAIL_REPLY_TO) cuando un pedido deja
 * productos en su stock mínimo o por debajo. Sin destinatario no envía nada.
 */
@Component
public class LowStockMailer {

    private static final Logger log = LoggerFactory.getLogger(LowStockMailer.class);

    private final StoreMailer mailer;
    private final String to;
    private final String frontendUrl;

    public LowStockMailer(
            StoreMailer mailer,
            @Value("${app.mail.alerts-to:}") String to,
            @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.mailer = mailer;
        this.to = to == null ? "" : to.trim();
        this.frontendUrl = frontendUrl.replaceAll("/+$", "");
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onLowStock(LowStockEvent event) {
        if (to.isEmpty() || !mailer.isConfigured() || event.items().isEmpty()) {
            return;
        }
        String subject = event.items().size() == 1
                ? "Queda poco stock de " + event.items().get(0).name()
                : "Queda poco stock de " + event.items().size() + " productos";
        String link = frontendUrl + "/admin/productos";
        String text = "Estos productos quedaron con poco stock:\n\n"
                + event.items().stream().map(i -> "- " + i.name() + ": " + i.stockLabel())
                        .collect(Collectors.joining("\n"))
                + "\n\nCargá stock en el panel: " + link;
        String rows = event.items().stream()
                .map(i -> "<tr><td style=\"padding:8px 0;border-bottom:1px solid #2c3326\">"
                        + HtmlUtils.htmlEscape(i.name())
                        + "</td><td style=\"padding:8px 0;border-bottom:1px solid #2c3326;text-align:right;color:#d9a441;font-weight:bold\">"
                        + i.stockLabel() + "</td></tr>")
                .collect(Collectors.joining());
        String html = """
                <div style="background:#12160f;padding:32px 16px;font-family:Arial,sans-serif;color:#e8e4d8">
                  <div style="max-width:520px;margin:0 auto;background:#1b2117;border-radius:16px;padding:28px">
                    <p style="margin:0 0 6px;letter-spacing:3px;font-size:12px;color:#c9a35a">STOCK BAJO</p>
                    <h1 style="margin:0 0 16px;font-size:22px">Hay que reponer</h1>
                    <table style="width:100%%;border-collapse:collapse;font-size:15px">%s</table>
                    <p style="margin:24px 0 0"><a href="%s" style="background:#c9a35a;color:#12160f;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Cargar stock</a></p>
                    <p style="margin:20px 0 0;font-size:12px;color:#8d927f">Aviso cuando un producto llega a su stock mínimo. Lo cambiás al editar el producto.</p>
                  </div>
                </div>
                """.formatted(rows, link);
        try {
            mailer.send(to, subject, text, html);
        } catch (Exception e) {
            log.error("No se pudo enviar el aviso de stock bajo", e);
        }
    }
}
