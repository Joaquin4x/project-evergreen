package com.naturalchill.backend.exception;

public class TooManyRequestsException extends RuntimeException {

    public TooManyRequestsException() {
        super("Hiciste demasiados intentos. Esperá unos minutos y probá de nuevo.");
    }
}
