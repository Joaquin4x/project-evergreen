package com.naturalchill.backend.payment;

import org.junit.jupiter.api.Test;

import java.net.InetAddress;
import java.net.ServerSocket;
import java.time.Duration;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTimeoutPreemptively;

class MercadoPagoClientTimeoutTest {

    /** El servidor acepta la conexión y nunca responde. */
    @Test
    void givesUpWhenMercadoPagoHangs() throws Exception {
        try (ServerSocket silent = new ServerSocket(0, 5, InetAddress.getLoopbackAddress())) {
            MercadoPagoClient client = new MercadoPagoClient(
                    "test-token", "http://127.0.0.1:" + silent.getLocalPort(), Duration.ofMillis(300));

            assertTimeoutPreemptively(Duration.ofSeconds(5), () ->
                    assertThrows(MercadoPagoUnavailableException.class, () -> client.getPayment("123")));
        }
    }
}
