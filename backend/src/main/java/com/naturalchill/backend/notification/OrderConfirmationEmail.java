package com.naturalchill.backend.notification;

import com.naturalchill.backend.entity.Order;
import com.naturalchill.backend.entity.OrderItem;
import com.naturalchill.backend.entity.PaymentMethod;
import com.naturalchill.backend.entity.ShippingMethod;
import com.naturalchill.backend.entity.StoreInfo;

import java.math.BigDecimal;

import static org.springframework.web.util.HtmlUtils.htmlEscape;

/** Asunto y cuerpo (texto y HTML) del email que confirma un pedido al cliente. */
final class OrderConfirmationEmail {

    static final String STORE = "Natural Chill";

    private static final String GOLD = "#C7A15A";
    private static final String DARK = "#101511";
    private static final String CARD = "#182018";
    private static final String TEXT = "#F3EFE6";
    private static final String MUTED = "#B8B3A7";

    private final Order order;
    private final StoreInfo store;
    private final String trackingUrl;

    OrderConfirmationEmail(Order order, StoreInfo store, String frontendUrl) {
        this.order = order;
        this.store = store;
        this.trackingUrl = frontendUrl + "/pedido/" + order.getCode();
    }

    String subject() {
        return "Recibimos tu pedido " + order.getCode() + " - " + STORE;
    }

    // ---------------------------------------------------------------- texto

    String text() {
        StringBuilder t = new StringBuilder();
        t.append("¡Hola ").append(firstName()).append("!\n\n")
                .append("Gracias por tu compra en ").append(STORE).append(". Recibimos tu pedido ")
                .append(order.getCode()).append(".\n\n")
                .append("Seguí tu pedido: ").append(trackingUrl).append("\n\n")
                .append("PRODUCTOS\n");
        for (OrderItem item : order.getItems()) {
            t.append("- ").append(item.getQuantity()).append(" × ").append(item.getName())
                    .append(": ").append(money(item.getSubtotal())).append("\n");
        }
        t.append("\nSubtotal: ").append(money(order.getSubtotal())).append("\n")
                .append(order.getCouponCode() == null ? "" : couponLabel() + ": " + discountText() + "\n")
                .append(order.getPaymentDiscount() == null ? "" : TRANSFER_LABEL + ": " + transferDiscountText() + "\n")
                .append("Envío: ").append(shippingCostText()).append("\n")
                .append("Total: ").append(money(order.getTotal())).append("\n\n")
                .append("ENTREGA\n").append(deliveryText()).append("\n\n")
                .append("PAGO\n").append(paymentText()).append("\n");
        if (order.getNotes() != null) {
            t.append("\nTus notas: ").append(order.getNotes()).append("\n");
        }
        t.append("\n¿Dudas? Escribinos por WhatsApp al ").append(store.getWhatsapp())
                .append(" con tu código de pedido.\n\n").append(STORE);
        return t.toString();
    }

    // ---------------------------------------------------------------- HTML

    String html() {
        StringBuilder rows = new StringBuilder();
        for (OrderItem item : order.getItems()) {
            rows.append("<tr><td style=\"padding:8px 0;color:").append(TEXT).append(";\">")
                    .append(item.getQuantity()).append(" × ").append(esc(item.getName()))
                    .append("</td><td style=\"padding:8px 0;text-align:right;color:").append(TEXT)
                    .append(";white-space:nowrap;\">").append(money(item.getSubtotal())).append("</td></tr>");
        }
        String notes = order.getNotes() == null ? "" : section("Tus notas", esc(order.getNotes()));

        return "<!DOCTYPE html><html lang=\"es\"><head><meta charset=\"UTF-8\">"
                + "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
                + "<title>" + esc(subject()) + "</title></head>"
                + "<body style=\"margin:0;padding:0;background:" + DARK + ";font-family:Arial,Helvetica,sans-serif;\">"
                + "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background:" + DARK + ";\">"
                + "<tr><td align=\"center\" style=\"padding:32px 16px;\">"
                + "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"max-width:560px;\">"
                + "<tr><td style=\"padding-bottom:24px;text-align:center;font-size:22px;font-weight:bold;color:" + TEXT + ";\">" + STORE + "</td></tr>"
                + "<tr><td style=\"background:" + CARD + ";border-radius:16px;padding:32px;\">"
                + "<p style=\"margin:0 0 8px;font-size:13px;letter-spacing:2px;text-transform:uppercase;color:" + GOLD + ";\">Pedido confirmado</p>"
                + "<h1 style=\"margin:0 0 16px;font-size:24px;color:" + TEXT + ";\">¡Gracias, " + esc(firstName()) + "!</h1>"
                + "<p style=\"margin:0 0 24px;font-size:15px;line-height:22px;color:" + MUTED + ";\">Recibimos tu pedido "
                + "<strong style=\"color:" + TEXT + ";\">" + esc(order.getCode()) + "</strong>. Te vamos avisando cada novedad.</p>"
                + "<p style=\"margin:0 0 28px;\"><a href=\"" + esc(trackingUrl) + "\" style=\"display:inline-block;background:" + GOLD
                + ";color:" + DARK + ";text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:10px;\">Seguir mi pedido</a></p>"
                + "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"font-size:14px;border-top:1px solid #2a3326;\">"
                + rows
                + totalRow("Subtotal", money(order.getSubtotal()), false)
                + (order.getCouponCode() == null ? "" : totalRow(couponLabel(), discountText(), false))
                + (order.getPaymentDiscount() == null ? "" : totalRow(TRANSFER_LABEL, transferDiscountText(), false))
                + totalRow("Envío", shippingCostText(), false)
                + totalRow("Total", money(order.getTotal()), true)
                + "</table>"
                + section("Entrega", esc(deliveryText()))
                + section("Pago", esc(paymentText()))
                + notes
                + "</td></tr>"
                + "<tr><td style=\"padding:24px 8px;text-align:center;font-size:13px;line-height:20px;color:" + MUTED + ";\">"
                + "¿Dudas? Escribinos por <a href=\"" + store.getWhatsappUrl() + "\" style=\"color:" + GOLD + ";\">WhatsApp al "
                + store.getWhatsapp() + "</a> con tu código de pedido.</td></tr>"
                + "</table></td></tr></table></body></html>";
    }

    private static String totalRow(String label, String value, boolean strong) {
        String style = strong
                ? "padding:12px 0 0;font-size:18px;font-weight:bold;color:" + TEXT + ";"
                : "padding:4px 0;color:" + MUTED + ";";
        String border = label.equals("Subtotal") ? "border-top:1px solid #2a3326;padding-top:12px;" : "";
        return "<tr><td style=\"" + style + border + "\">" + label + "</td>"
                + "<td style=\"" + style + border + "text-align:right;\">" + esc(value) + "</td></tr>";
    }

    private static String section(String title, String body) {
        return "<p style=\"margin:28px 0 6px;font-size:13px;letter-spacing:2px;text-transform:uppercase;color:" + GOLD + ";\">"
                + title + "</p><p style=\"margin:0;font-size:14px;line-height:21px;color:" + TEXT + ";\">" + body + "</p>";
    }

    // ---------------------------------------------------------------- textos comunes

    private String firstName() {
        String name = order.getCustomerName().trim();
        int space = name.indexOf(' ');
        return space > 0 ? name.substring(0, space) : name;
    }

    private String couponLabel() {
        return "Cupón " + order.getCouponCode();
    }

    private String discountText() {
        return "-" + money(order.getDiscount());
    }

    private static final String TRANSFER_LABEL = "Descuento por transferencia";

    private String transferDiscountText() {
        return "-" + money(order.getPaymentDiscount());
    }

    private String shippingCostText() {
        return order.getShippingCost().signum() == 0 ? "Gratis" : money(order.getShippingCost());
    }

    private String deliveryText() {
        ShippingMethod method = order.getShippingMethod();
        if (method == ShippingMethod.PICKUP) {
            return "Retiro en el local. Te avisamos cuando tu pedido esté listo para retirar.";
        }
        String zone = switch (method) {
            case MONTEVIDEO -> "Envío a Montevideo";
            case CANELONES -> "Envío a Canelones";
            default -> "Envío al interior";
        };
        StringBuilder address = new StringBuilder(zone);
        if (order.getShippingAddress() != null) {
            address.append(": ").append(order.getShippingAddress());
        }
        if (order.getShippingCity() != null) {
            address.append(", ").append(order.getShippingCity());
        }
        return address.append(".").toString();
    }

    private String paymentText() {
        if (Boolean.TRUE.equals(order.getPaid())) {
            return "Pago recibido. ¡Gracias!";
        }
        if (order.getPaymentMethod() == PaymentMethod.BANK_TRANSFER) {
            return "Transferencia bancaria: transferí " + money(order.getTotal()) + " a " + store.getTransferAccount()
                    + " y mandanos el comprobante por WhatsApp al " + store.getWhatsapp() + " con tu código "
                    + order.getCode() + ". Preparamos tu pedido cuando se acredite el pago.";
        }
        return "Mercado Pago. Si todavía no completaste el pago, podés hacerlo desde la página de tu pedido.";
    }

    private static String money(BigDecimal amount) {
        return "$" + amount.stripTrailingZeros().toPlainString();
    }

    private static String esc(String value) {
        return htmlEscape(value, "UTF-8");
    }

}
