package com.naturalchill.backend.entity;

import java.util.Set;

/**
 * Ciclo de vida del pedido. Carrito y checkout ocurren en el frontend;
 * el pedido nace en CONFIRMED cuando el backend valida precios y stock.
 */
public enum OrderStatus {
    CONFIRMED,
    PREPARING,
    READY,
    IN_TRANSIT,
    DELIVERED,
    COMPLETED,
    CANCELLED;

    public Set<OrderStatus> nextStatuses(ShippingMethod shippingMethod) {
        return switch (this) {
            case CONFIRMED -> Set.of(PREPARING, CANCELLED);
            case PREPARING -> Set.of(READY, CANCELLED);
            case READY -> shippingMethod == ShippingMethod.PICKUP
                    ? Set.of(DELIVERED, CANCELLED)
                    : Set.of(IN_TRANSIT, CANCELLED);
            case IN_TRANSIT -> Set.of(DELIVERED);
            case DELIVERED -> Set.of(COMPLETED);
            case COMPLETED, CANCELLED -> Set.of();
        };
    }
}
