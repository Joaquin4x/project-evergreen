package com.naturalchill.backend.payment;

import com.naturalchill.backend.entity.Order;
import com.naturalchill.backend.entity.OrderStatus;
import com.naturalchill.backend.entity.PaymentMethod;
import com.naturalchill.backend.notification.PaymentAlertEvent;
import com.naturalchill.backend.repository.OrderRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class MercadoPagoAlertsTest {

    private final MercadoPagoClient client = mock(MercadoPagoClient.class);
    private final OrderRepository orders = mock(OrderRepository.class);
    private final ApplicationEventPublisher events = mock(ApplicationEventPublisher.class);
    private final MercadoPagoService service = new MercadoPagoService(client, orders, events, "https://tienda.test", "");
    private final Order order = Order.builder().code("EG-TEST").status(OrderStatus.CONFIRMED)
            .paymentMethod(PaymentMethod.MERCADO_PAGO).total(new BigDecimal("390")).build();

    @BeforeEach
    void setUp() {
        when(client.isConfigured()).thenReturn(true);
        when(orders.findByCodeForUpdate("EG-TEST")).thenReturn(Optional.of(order));
    }

    private void notify(String id, String status) {
        when(client.getPayment(id)).thenReturn(
                new MercadoPagoClient.Payment(id, status, "EG-TEST", new BigDecimal("390"), "UYU"));
        service.handleNotification(id);
    }

    private void alertsSent(int count) {
        verify(events, times(count)).publishEvent(any(PaymentAlertEvent.class));
    }

    @Test
    void aNormalPaymentDoesNotAlert() {
        notify("1", "approved");
        notify("1", "approved");
        assertTrue(order.getPaid());
        assertEquals("1", order.getPaymentReference());
        assertNull(order.getPaymentAlert());
        alertsSent(0);
    }

    @Test
    void aSecondPaymentAlertsOnceUntilItIsRefunded() {
        notify("1", "approved");
        notify("2", "approved");
        notify("2", "approved");
        assertTrue(order.getPaymentAlert().contains("n.º 2"));
        assertEquals("1", order.getPaymentReference());
        alertsSent(1);

        notify("2", "refunded");
        assertTrue(order.getPaid());
        assertNull(order.getPaymentAlert());
        alertsSent(1);
    }

    @Test
    void payingACancelledOrderAlertsUntilItIsRefunded() {
        order.setStatus(OrderStatus.CANCELLED);
        notify("1", "approved");
        assertTrue(order.getPaymentAlert().contains("cancelado"));
        alertsSent(1);

        notify("1", "refunded");
        assertNull(order.getPaymentAlert());
        alertsSent(1);
    }

    @Test
    void aChargebackLeavesTheOrderUnpaidAndCanBeReverted() {
        notify("1", "approved");
        notify("1", "charged_back");
        assertFalse(order.getPaid());
        assertTrue(order.getPaymentAlert().contains("Contracargo"));
        alertsSent(1);

        notify("1", "approved");
        assertTrue(order.getPaid());
        assertNull(order.getPaymentAlert());
    }

    @Test
    void refundingAnOpenOrderLeavesItUnpaid() {
        notify("1", "approved");
        notify("1", "refunded");
        assertFalse(order.getPaid());
        alertsSent(1);
    }
}
