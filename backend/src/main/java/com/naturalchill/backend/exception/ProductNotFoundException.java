package com.naturalchill.backend.exception;

public class ProductNotFoundException extends RuntimeException {

    public ProductNotFoundException(Long id) {
        super("No existe un producto con ID " + id);
    }
}