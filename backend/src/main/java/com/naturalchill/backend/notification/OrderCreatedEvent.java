package com.naturalchill.backend.notification;

/** Se publica al confirmar un pedido nuevo; los avisos salen después de guardarlo. */
public record OrderCreatedEvent(Long orderId) {
}
