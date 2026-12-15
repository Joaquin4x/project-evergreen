package com.naturalchill.backend.entity;

import java.math.BigDecimal;

/** Métodos de envío con su costo. El precio lo fija el backend, nunca el cliente. */
public enum ShippingMethod {
    MONTEVIDEO(new BigDecimal("170")),
    CANELONES(new BigDecimal("220")),
    INTERIOR(new BigDecimal("235")),
    PICKUP(BigDecimal.ZERO);

    private final BigDecimal cost;

    ShippingMethod(BigDecimal cost) {
        this.cost = cost;
    }

    public BigDecimal getCost() {
        return cost;
    }
}
