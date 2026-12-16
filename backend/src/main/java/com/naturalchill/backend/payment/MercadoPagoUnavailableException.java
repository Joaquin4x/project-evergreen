package com.naturalchill.backend.payment;

/** Mercado Pago no está configurado o no respondió: el pedido existe, pero no hay link de pago. */
public class MercadoPagoUnavailableException extends RuntimeException {

    public MercadoPagoUnavailableException(String message) {
        super(message);
    }

    public MercadoPagoUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }
}
