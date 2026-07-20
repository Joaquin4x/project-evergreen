package com.naturalchill.backend.exception;

public class UserNotFoundException extends RuntimeException {

    public UserNotFoundException(Long id) {
        super("No existe un usuario con ID " + id);
    }

    public UserNotFoundException(String email) {
        super("No existe un usuario con email " + email);
    }
}