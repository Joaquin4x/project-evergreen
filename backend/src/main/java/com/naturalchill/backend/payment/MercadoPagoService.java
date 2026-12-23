package com.naturalchill.backend.payment;

import com.naturalchill.backend.entity.Order;
import com.naturalchill.backend.entity.OrderItem;
import com.naturalchill.backend.entity.OrderStatus;
import com.naturalchill.backend.entity.PaymentMethod;
import com.naturalchill.backend.exception.OrderNotFoundException;
import com.naturalchill.backend.notification.PaymentAlertEvent;
import com.naturalchill.backend.repository.OrderRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Cobro de pedidos con Mercado Pago (Checkout Pro).
 *
 * El link se crea con los importes guardados en el pedido (nunca con datos del cliente).
 * Un pedido se marca como pagado solo después de consultar el pago en la API de
 * Mercado Pago y comprobar que está aprobado, que es de este pedido y que cubre el total.
 */
@Service
public class MercadoPagoService {

    private static final Logger log = LoggerFactory.getLogger(MercadoPagoService.class);
    private static final String CURRENCY = "UYU";

    private final MercadoPagoClient client;
    private final OrderRepository orderRepository;
    private final ApplicationEventPublisher events;
    private final String frontendUrl;
    private final String publicBackendUrl;

    public MercadoPagoService(
            MercadoPagoClient client,
            OrderRepository orderRepository,
            ApplicationEventPublisher events,
            @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl,
            @Value("${app.backend-public-url:}") String publicBackendUrl) {
        this.client = client;
        this.orderRepository = orderRepository;
        this.events = events;
        this.frontendUrl = stripSlash(frontendUrl);
        this.publicBackendUrl = stripSlash(publicBackendUrl);
    }

    /** Link de pago para un pedido con Mercado Pago que todavía no se pagó. */
    @Transactional(readOnly = true)
    public String createCheckoutUrl(String code) {
        Order order = findByCode(code);

        if (order.getPaymentMethod() != PaymentMethod.MERCADO_PAGO) {
            throw new IllegalArgumentException("Este pedido se paga por transferencia bancaria.");
        }
        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new IllegalArgumentException("El pedido está cancelado.");
        }
        if (Boolean.TRUE.equals(order.getPaid())) {
            throw new IllegalArgumentException("Este pedido ya está pagado.");
        }

        return client.createPreference(preferenceFor(order)).url();
    }

    /**
     * Verifica en Mercado Pago si el pedido ya se pagó y, si corresponde, lo marca como pagado.
     * Con número de pago (el cliente volvió de Mercado Pago) se consulta ese pago; sin él,
     * se buscan los pagos del pedido por su código. Así el pedido queda al día aunque el
     * cliente no vuelva a la tienda o el aviso de Mercado Pago no llegue (por ejemplo, en local).
     * Devuelve true si el pedido está pagado.
     */
    @Transactional
    public boolean confirmFromReturn(String code, String paymentId) {
        String orderCode = normalize(code);
        OrderRepository.PaymentState state = orderRepository.findPaymentStateByCode(orderCode)
                .orElseThrow(MercadoPagoService::notFound);
        if (state.paid()) {
            return true;
        }
        if (state.method() != PaymentMethod.MERCADO_PAGO || !client.isConfigured()) {
            return false;
        }
        if (paymentId != null && paymentId.matches("\\d{1,20}")) {
            MercadoPagoClient.Payment payment = client.getPayment(paymentId);
            if (payment != null && applyPayment(orderCode, payment)) {
                return true;
            }
        }
        return client.findPaymentsByReference(orderCode).stream()
                .filter(MercadoPagoClient.Payment::isApproved)
                .anyMatch(payment -> applyPayment(orderCode, payment));
    }

    /** Aviso (webhook) de Mercado Pago: se consulta el pago y se aplica al pedido de su referencia. */
    @Transactional
    public void handleNotification(String paymentId) {
        if (!client.isConfigured() || paymentId == null || !paymentId.matches("\\d{1,20}")) {
            return;
        }
        MercadoPagoClient.Payment payment = client.getPayment(paymentId);
        if (payment == null || payment.externalReference() == null) {
            return;
        }
        applyPayment(payment.externalReference(), payment);
    }

    /** Bloquea el pedido recién acá, con la respuesta de Mercado Pago ya en mano. Devuelve si queda pagado. */
    private boolean applyPayment(String orderCode, MercadoPagoClient.Payment payment) {
        if (!orderCode.equals(payment.externalReference())) {
            log.warn("El pago {} no corresponde al pedido {}", payment.id(), orderCode);
            return false;
        }
        Order order = orderRepository.findByCodeForUpdate(orderCode).orElse(null);
        if (order == null) {
            return false;
        }
        if (payment.isReversed()) {
            applyReversal(order, payment);
            return Boolean.TRUE.equals(order.getPaid());
        }
        if (!payment.isApproved()) {
            return Boolean.TRUE.equals(order.getPaid());
        }
        if (!CURRENCY.equals(payment.currency())
                || payment.amount() == null
                || payment.amount().compareTo(order.getTotal()) < 0) {
            log.warn("El pago {} del pedido {} no cubre el total ({} {} de {})",
                    payment.id(), order.getCode(), payment.currency(), payment.amount(), order.getTotal());
            return false;
        }
        if (Boolean.TRUE.equals(order.getPaid())) {
            if (order.getPaymentReference() == null) {
                order.setPaymentReference(payment.id()); // el admin lo había marcado como pagado a mano
            } else if (!order.getPaymentReference().equals(payment.id())) {
                alert(order, "Segundo cobro de Mercado Pago (" + label(payment) + "): hay que devolverlo.");
            }
            return true;
        }

        clearAlerts(order, payment); // por ejemplo, un contracargo que se resolvió a favor de la tienda
        if (order.getStatus() == OrderStatus.CANCELLED) {
            alert(order, "Se cobró con el pedido ya cancelado (" + label(payment) + "): hay que devolverlo.");
        }

        order.setPaid(true);
        order.setPaymentReference(payment.id());
        log.info("Pedido {} pagado con Mercado Pago (pago {})", order.getCode(), payment.id());
        return true;
    }

    /** Mercado Pago le devolvió la plata al cliente, por una devolución o un contracargo. */
    private void applyReversal(Order order, MercadoPagoClient.Payment payment) {
        boolean chargeback = "charged_back".equals(payment.status());
        boolean current = payment.id().equals(order.getPaymentReference());
        if (!chargeback && (!current || order.getStatus() == OrderStatus.CANCELLED)) {
            clearAlerts(order, payment); // era justo la devolución que faltaba
            return;
        }
        if (current) {
            order.setPaid(false);
        }
        alert(order, chargeback
                ? "Contracargo: el cliente desconoció un cobro (" + label(payment) + "). No entregues el pedido sin revisarlo."
                : "Mercado Pago devolvió el cobro (" + label(payment) + "): el pedido quedó sin pagar.");
    }

    /** Lo deja a la vista en el panel y avisa por email una sola vez, aunque Mercado Pago repita el aviso. */
    private void alert(Order order, String message) {
        String current = order.getPaymentAlert();
        if (current != null && current.lines().anyMatch(message::equals)) {
            return;
        }
        log.warn("Pedido {}: {}", order.getCode(), message);
        String joined = current == null ? message : current + "\n" + message;
        if (joined.length() <= 1000) {
            order.setPaymentAlert(joined);
        }
        events.publishEvent(new PaymentAlertEvent(order.getCode(), message));
    }

    private static void clearAlerts(Order order, MercadoPagoClient.Payment payment) {
        if (order.getPaymentAlert() == null) {
            return;
        }
        String left = order.getPaymentAlert().lines()
                .filter(line -> !line.contains(label(payment)))
                .collect(Collectors.joining("\n"));
        order.setPaymentAlert(left.isEmpty() ? null : left);
    }

    private static String label(MercadoPagoClient.Payment payment) {
        return "pago n.º " + payment.id();
    }

    private Map<String, Object> preferenceFor(Order order) {
        List<Map<String, Object>> items = new ArrayList<>();
        if (order.getCouponCode() != null) {
            // Mercado Pago no resta descuentos: se cobra una sola línea con los productos ya rebajados.
            items.add(item("Pedido " + order.getCode() + " (cupón " + order.getCouponCode() + ")", 1,
                    order.getTotal().subtract(order.getShippingCost())));
        } else {
            for (OrderItem item : order.getItems()) {
                items.add(item(item.getName(), item.getQuantity(), item.getUnitPrice()));
            }
        }
        if (order.getShippingCost().signum() > 0) {
            items.add(item("Envío", 1, order.getShippingCost()));
        }

        String orderUrl = frontendUrl + "/pedido/" + order.getCode();

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("items", items);
        body.put("external_reference", order.getCode());
        body.put("statement_descriptor", "NATURAL CHILL");
        body.put("back_urls", Map.of("success", orderUrl, "pending", orderUrl, "failure", orderUrl));
        // Mercado Pago solo acepta volver solo al sitio con una URL https.
        if (orderUrl.startsWith("https://")) {
            body.put("auto_return", "approved");
        }
        if (publicBackendUrl.startsWith("https://")) {
            body.put("notification_url", publicBackendUrl + "/api/payments/mercadopago/webhook");
        }
        return body;
    }

    private static Map<String, Object> item(String title, int quantity, BigDecimal unitPrice) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("title", title);
        item.put("quantity", quantity);
        item.put("unit_price", unitPrice);
        item.put("currency_id", CURRENCY);
        return item;
    }

    private Order findByCode(String code) {
        return orderRepository.findByCode(normalize(code)).orElseThrow(MercadoPagoService::notFound);
    }

    private static String normalize(String code) {
        return code.trim().toUpperCase(Locale.ROOT);
    }

    private static OrderNotFoundException notFound() {
        return new OrderNotFoundException("No encontramos un pedido con ese código.");
    }

    private static String stripSlash(String url) {
        if (url == null) return "";
        String trimmed = url.trim();
        return trimmed.endsWith("/") ? trimmed.substring(0, trimmed.length() - 1) : trimmed;
    }
}
