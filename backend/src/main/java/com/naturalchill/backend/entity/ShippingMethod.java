package com.naturalchill.backend.entity;

import java.math.BigDecimal;

/**
 * Métodos de envío con su costo. El precio lo fija el backend, nunca el cliente.
 * Las compras desde {@link #FREE_SHIPPING_FROM} tienen envío gratis a todo Uruguay.
 */
public enum ShippingMethod {
    MONTEVIDEO(new BigDecimal("170")),
    CANELONES(new BigDecimal("220")),
    INTERIOR(new BigDecimal("235")),
    PICKUP(BigDecimal.ZERO);

    /** Subtotal (productos) desde el que el envío es gratis. */
    public static final BigDecimal FREE_SHIPPING_FROM = new BigDecimal("2500");

    private final BigDecimal cost;

    ShippingMethod(BigDecimal cost) {
        this.cost = cost;
    }

    public BigDecimal getCost() {
        return cost;
    }

    /** Costo para un pedido con ese subtotal: gratis desde FREE_SHIPPING_FROM. */
    public BigDecimal costFor(BigDecimal subtotal) {
        return subtotal.compareTo(FREE_SHIPPING_FROM) >= 0 ? BigDecimal.ZERO : cost;
    }
}
