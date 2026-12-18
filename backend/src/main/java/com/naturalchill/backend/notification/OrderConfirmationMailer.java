package com.naturalchill.backend.notification;

import com.naturalchill.backend.entity.Order;
import com.naturalchill.backend.repository.OrderRepository;
import com.naturalchill.backend.repository.StoreInfoRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

/**
 * Manda al cliente el email de confirmación de su pedido. Corre después de guardar el pedido
 * y en otro hilo: si el correo falla, el pedido queda igual y el error va al log.
 * Sin envío de mails configurado (ver StoreMailer) no envía nada.
 */
@Component
public class OrderConfirmationMailer {

    private static final Logger log = LoggerFactory.getLogger(OrderConfirmationMailer.class);

    private final OrderRepository orderRepository;
    private final StoreInfoRepository storeInfo;
    private final StoreMailer mailer;
    private final String frontendUrl;

    public OrderConfirmationMailer(
            OrderRepository orderRepository,
            StoreInfoRepository storeInfo,
            StoreMailer mailer,
            @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.orderRepository = orderRepository;
        this.storeInfo = storeInfo;
        this.mailer = mailer;
        this.frontendUrl = frontendUrl.replaceAll("/+$", "");
    }

    public boolean isConfigured() {
        return mailer.isConfigured();
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    @Transactional(propagation = Propagation.REQUIRES_NEW, readOnly = true)
    public void onOrderCreated(OrderCreatedEvent event) {
        if (!mailer.isConfigured()) {
            return;
        }
        orderRepository.findById(event.orderId()).ifPresent(this::send);
    }

    private void send(Order order) {
        OrderConfirmationEmail email = new OrderConfirmationEmail(order, storeInfo.current(), frontendUrl);
        try {
            mailer.send(order.getCustomerEmail(), email.subject(), email.text(), email.html());
        } catch (Exception e) {
            log.error("No se pudo enviar el email de confirmación del pedido {}", order.getCode(), e);
        }
    }
}
