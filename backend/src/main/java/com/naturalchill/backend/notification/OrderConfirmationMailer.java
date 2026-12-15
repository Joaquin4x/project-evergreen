package com.naturalchill.backend.notification;

import com.naturalchill.backend.entity.Order;
import com.naturalchill.backend.repository.OrderRepository;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

/**
 * Manda al cliente el email de confirmación de su pedido. Corre después de guardar el pedido
 * y en otro hilo: si el correo falla, el pedido queda igual y el error va al log.
 * Sin servidor SMTP (MAIL_HOST) o remitente (MAIL_FROM) no envía nada.
 */
@Component
public class OrderConfirmationMailer {

    private static final Logger log = LoggerFactory.getLogger(OrderConfirmationMailer.class);

    private final OrderRepository orderRepository;
    private final ObjectProvider<JavaMailSender> mailSender;
    private final String from;
    private final String replyTo;
    private final String frontendUrl;
    private final boolean configured;

    public OrderConfirmationMailer(
            OrderRepository orderRepository,
            ObjectProvider<JavaMailSender> mailSender,
            @Value("${spring.mail.host:}") String host,
            @Value("${app.mail.from:}") String from,
            @Value("${app.mail.reply-to:}") String replyTo,
            @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.orderRepository = orderRepository;
        this.mailSender = mailSender;
        this.from = from == null ? "" : from.trim();
        this.replyTo = replyTo == null ? "" : replyTo.trim();
        this.frontendUrl = frontendUrl.replaceAll("/+$", "");
        this.configured = host != null && !host.isBlank() && !this.from.isEmpty();
    }

    public boolean isConfigured() {
        return configured;
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    @Transactional(propagation = Propagation.REQUIRES_NEW, readOnly = true)
    public void onOrderCreated(OrderCreatedEvent event) {
        if (!configured) {
            return;
        }
        JavaMailSender sender = mailSender.getIfAvailable();
        if (sender == null) {
            log.warn("Email de confirmación sin enviar: no hay servidor de correo configurado.");
            return;
        }
        orderRepository.findById(event.orderId()).ifPresent(order -> send(sender, order));
    }

    private void send(JavaMailSender sender, Order order) {
        OrderConfirmationEmail email = new OrderConfirmationEmail(order, frontendUrl);
        try {
            MimeMessage message = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(new InternetAddress(from, false));
            if (!replyTo.isEmpty()) {
                helper.setReplyTo(new InternetAddress(replyTo, false));
            }
            helper.setTo(order.getCustomerEmail());
            helper.setSubject(email.subject());
            helper.setText(email.text(), email.html());
            sender.send(message);
        } catch (Exception e) {
            log.error("No se pudo enviar el email de confirmación del pedido {}", order.getCode(), e);
        }
    }
}
