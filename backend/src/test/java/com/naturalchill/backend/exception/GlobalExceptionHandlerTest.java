package com.naturalchill.backend.exception;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

class GlobalExceptionHandlerTest {

    @Test
    void unexpectedErrorsHideTheirDetail() {
        var response = new GlobalExceptionHandler()
                .handleUnexpectedException(new RuntimeException("SELECT password FROM users"));

        assertEquals(500, response.getStatusCode().value());
        assertFalse(response.getBody().toString().contains("SELECT"));
    }
}
