package com.naturalchill.backend.notification;

import com.naturalchill.backend.entity.Order;
import com.naturalchill.backend.entity.OrderItem;
import com.naturalchill.backend.entity.PaymentMethod;
import com.naturalchill.backend.entity.ShippingMethod;
import com.naturalchill.backend.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Avisa al admin por WhatsApp de cada pedido nuevo. Corre después de que el pedido se guardó
 * y en otro hilo: si WhatsApp tarda o falla, el cliente no lo nota y el pedido queda igual.
 *
 * <p>La plantilla (por defecto "nuevo_pedido") recibe 8 parámetros, en este orden:
 * código, cliente, teléfono, productos, envío, pago, total y enlace al panel.
 */
@Component
public class NewOrderNotifier {

    private final OrderRepository orderRepository;
    private final WhatsAppClient whatsApp;
    private final String frontendUrl;

    public NewOrderNotifier(
            OrderRepository orderRepository,
            WhatsAppClient whatsApp,
            @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.orderRepository = orderRepository;
        this.whatsApp = whatsApp;
        this.frontendUrl = frontendUrl.replaceAll("/+$", "");
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    @Transactional(propagation = Propagation.REQUIRES_NEW, readOnly = true)
    public void onOrderCreated(OrderCreatedEvent event) {
        if (!whatsApp.isConfigured()) {
            return;
        }
        orderRepository.findById(event.orderId())
                .ifPresent(order -> whatsApp.sendToAdmins(parameters(order)));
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
        };
    }

    private static String money(BigDecimal amount) {
        return "$" + amount.stripTrailingZeros().toPlainString();
    }
}
