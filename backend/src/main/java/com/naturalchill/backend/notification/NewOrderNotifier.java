package com.naturalchill.backend.notification;

import com.naturalchill.backend.entity.Order;
import com.naturalchill.backend.entity.OrderItem;
import com.naturalchill.backend.entity.PaymentMethod;
import com.naturalchill.backend.entity.ShippingMethod;
import com.naturalchill.backend.repository.OrderRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.util.HtmlUtils;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Avisa a la tienda de cada pedido nuevo, por email (a STORE_ALERT_EMAIL o MAIL_REPLY_TO)
 * y por WhatsApp si está configurado. Corre después de que el pedido se guardó
 * y en otro hilo: si WhatsApp tarda o falla, el cliente no lo nota y el pedido queda igual.
 *
 * <p>La plantilla (por defecto "nuevo_pedido") recibe 8 parámetros, en este orden:
 * código, cliente, teléfono, productos, envío, pago, total y enlace al panel.
 */
@Component
public class NewOrderNotifier {

    private static final Logger log = LoggerFactory.getLogger(NewOrderNotifier.class);

    private final OrderRepository orderRepository;
    private final WhatsAppClient whatsApp;
    private final StoreMailer mailer;
    private final String alertsTo;
    private final String frontendUrl;

    public NewOrderNotifier(
            OrderRepository orderRepository,
            WhatsAppClient whatsApp,
            StoreMailer mailer,
            @Value("${app.mail.alerts-to:}") String alertsTo,
            @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.orderRepository = orderRepository;
        this.whatsApp = whatsApp;
        this.mailer = mailer;
        this.alertsTo = alertsTo == null ? "" : alertsTo.trim();
        this.frontendUrl = frontendUrl.replaceAll("/+$", "");
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    @Transactional(propagation = Propagation.REQUIRES_NEW, readOnly = true)
    public void onOrderCreated(OrderCreatedEvent event) {
        boolean byEmail = !alertsTo.isEmpty() && mailer.isConfigured();
        if (!byEmail && !whatsApp.isConfigured()) {
            return;
        }
        orderRepository.findById(event.orderId()).ifPresent(order -> {
            if (byEmail) {
                sendEmail(order);
            }
            if (whatsApp.isConfigured()) {
                whatsApp.sendToAdmins(parameters(order));
            }
        });
    }

    private void sendEmail(Order order) {
        String subject = "Pedido nuevo " + order.getCode() + " - " + money(order.getTotal());
        String panel = frontendUrl + "/admin/pedidos";
        List<String[]> rows = new ArrayList<>(List.of(
                new String[]{"Cliente", order.getCustomerName()},
                new String[]{"Teléfono", order.getCustomerPhone()},
                new String[]{"Email", order.getCustomerEmail()},
                new String[]{"Entrega", shippingLabel(order)}));
        if (order.getShippingMethod() != ShippingMethod.PICKUP && order.getShippingAddress() != null) {
            rows.add(new String[]{"Dirección", order.getShippingAddress()});
        }
        rows.add(new String[]{"Pago", paymentLabel(order.getPaymentMethod())});
        if (order.getNotes() != null && !order.getNotes().isBlank()) {
            rows.add(new String[]{"Notas", order.getNotes()});
        }

        StringBuilder text = new StringBuilder("Pedido nuevo " + order.getCode() + "\n\n");
        rows.forEach(r -> text.append(r[0]).append(": ").append(r[1]).append("\n"));
        text.append("\nProductos:\n");
        order.getItems().forEach(i -> text.append("- ").append(itemLine(i)).append(": ").append(money(i.getSubtotal())).append("\n"));
        boolean hasCoupon = order.getCouponCode() != null;
        if (hasCoupon) {
            text.append("\nCupón ").append(order.getCouponCode()).append(": -").append(money(order.getDiscount()));
        }
        if (order.getPaymentDiscount() != null) {
            text.append("\nDescuento por transferencia: -").append(money(order.getPaymentDiscount()));
        }
        text.append("\nEnvío: ").append(money(order.getShippingCost()))
                .append("\nTotal: ").append(money(order.getTotal()))
                .append("\n\nVer en el panel: ").append(panel);

        String cell = "padding:6px 0;border-bottom:1px solid #2c3326;vertical-align:top;";
        String details = rows.stream()
                .map(r -> "<tr><td style=\"" + cell + "color:#8d927f;width:90px\">" + r[0] + "</td><td style=\"" + cell + "\">"
                        + HtmlUtils.htmlEscape(r[1] == null ? "" : r[1]) + "</td></tr>")
                .collect(Collectors.joining());
        String items = order.getItems().stream()
                .map(i -> "<tr><td style=\"" + cell + "\">" + HtmlUtils.htmlEscape(itemLine(i)) + "</td><td style=\"" + cell
                        + "text-align:right;white-space:nowrap\">" + money(i.getSubtotal()) + "</td></tr>")
                .collect(Collectors.joining());
        if (hasCoupon) {
            items += "<tr><td style=\"padding:6px 0;color:#8d927f\">Cupón " + order.getCouponCode()
                    + "</td><td style=\"padding:6px 0;text-align:right\">-" + money(order.getDiscount()) + "</td></tr>";
        }
        if (order.getPaymentDiscount() != null) {
            items += "<tr><td style=\"padding:6px 0;color:#8d927f\">Descuento por transferencia"
                    + "</td><td style=\"padding:6px 0;text-align:right\">-" + money(order.getPaymentDiscount()) + "</td></tr>";
        }
        String html = """
                <div style="background:#12160f;padding:32px 16px;font-family:Arial,sans-serif;color:#e8e4d8">
                  <div style="max-width:560px;margin:0 auto;background:#1b2117;border-radius:16px;padding:28px">
                    <p style="margin:0 0 6px;letter-spacing:3px;font-size:12px;color:#c9a35a">PEDIDO NUEVO</p>
                    <h1 style="margin:0 0 18px;font-size:22px">%s · %s</h1>
                    <table style="width:100%%;border-collapse:collapse;font-size:14px">%s</table>
                    <p style="margin:22px 0 6px;letter-spacing:3px;font-size:12px;color:#c9a35a">PRODUCTOS</p>
                    <table style="width:100%%;border-collapse:collapse;font-size:14px">%s
                      <tr><td style="padding:6px 0;color:#8d927f">Envío</td><td style="padding:6px 0;text-align:right">%s</td></tr>
                      <tr><td style="padding:6px 0;font-weight:bold">Total</td><td style="padding:6px 0;text-align:right;font-weight:bold;color:#c9a35a">%s</td></tr>
                    </table>
                    <p style="margin:24px 0 0"><a href="%s" style="background:#c9a35a;color:#12160f;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Ver en el panel</a></p>
                  </div>
                </div>
                """.formatted(HtmlUtils.htmlEscape(order.getCode()), money(order.getTotal()), details, items,
                money(order.getShippingCost()), money(order.getTotal()), panel);
        try {
            mailer.send(alertsTo, subject, text.toString(), html);
        } catch (Exception e) {
            log.error("No se pudo enviar el aviso del pedido nuevo {}", order.getCode(), e);
        }
    }

    List<String> parameters(Order order) {
        String products = order.getItems().stream()
                .map(NewOrderNotifier::itemLine)
                .collect(Collectors.joining(", "));
        return List.of(
                order.getCode(),
                order.getCustomerName(),
                order.getCustomerPhone(),
                products,
                shippingLabel(order),
                paymentLabel(order.getPaymentMethod()),
                money(order.getTotal()),
                frontendUrl + "/admin/pedidos");
    }

    private static String itemLine(OrderItem item) {
        return item.getQuantity() + " × " + item.getName();
    }

    private static String shippingLabel(Order order) {
        ShippingMethod method = order.getShippingMethod();
        String label = switch (method) {
            case MONTEVIDEO -> "Montevideo";
            case CANELONES -> "Canelones";
            case INTERIOR -> "Interior";
            case PICKUP -> "Retiro en local";
        };
        if (method != ShippingMethod.PICKUP && order.getShippingCity() != null) {
            label += " (" + order.getShippingCity() + ")";
        }
        if (method != ShippingMethod.PICKUP && order.getShippingCost().signum() == 0) {
            label += ", envío gratis";
        }
        return label;
    }

    private static String paymentLabel(PaymentMethod method) {
        return switch (method) {
            case BANK_TRANSFER -> "Transferencia (a confirmar)";
            case MERCADO_PAGO -> "Mercado Pago (pendiente de pago)";
            case CASH -> "Efectivo";
        };
    }

    private static String money(BigDecimal amount) {
        return "$" + amount.stripTrailingZeros().toPlainString();
    }
}
