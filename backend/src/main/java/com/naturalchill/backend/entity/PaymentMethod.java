package com.naturalchill.backend.entity;

public enum PaymentMethod {
    BANK_TRANSFER,
    MERCADO_PAGO,
    /** Solo para ventas cargadas desde el panel. */
    CASH
}
