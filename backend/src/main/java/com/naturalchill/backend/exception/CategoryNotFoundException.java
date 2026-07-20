package com.naturalchill.backend.exception;

public class CategoryNotFoundException extends RuntimeException {

    public CategoryNotFoundException(Long id) {
        super("No existe una categoría con ID " + id);
    }
}