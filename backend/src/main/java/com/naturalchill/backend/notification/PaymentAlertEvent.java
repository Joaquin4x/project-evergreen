package com.naturalchill.backend.notification;

/** Un cobro de Mercado Pago que el admin tiene que resolver a mano. */
public record PaymentAlertEvent(String orderCode, String message) {
}
