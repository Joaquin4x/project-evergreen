package com.naturalchill.backend.payment;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.math.BigDecimal;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.Map;

/**
 * Llamadas a la API de Mercado Pago (Checkout Pro) con el Access Token de la cuenta.
 * Sin token configurado, {@link #isConfigured()} es false y no se llama a nada.
 */
@Component
public class MercadoPagoClient {

    private static final Logger log = LoggerFactory.getLogger(MercadoPagoClient.class);
    private static final String UNAVAILABLE =
            "No pudimos conectar con Mercado Pago. Intentá de nuevo en unos minutos o pagá por transferencia.";

    private final RestClient restClient;
    private final boolean configured;

    public MercadoPagoClient(
            @Value("${mercadopago.access-token:}") String accessToken,
            @Value("${mercadopago.api-url:https://api.mercadopago.com}") String apiUrl,
            @Value("${mercadopago.read-timeout:10s}") Duration readTimeout) {
        this.configured = accessToken != null && !accessToken.isBlank();
        // Quien llama tiene una conexión a la base tomada: sin tope, un cuelgue de Mercado Pago frena toda la tienda.
        JdkClientHttpRequestFactory timeouts = new JdkClientHttpRequestFactory(
                HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build());
        timeouts.setReadTimeout(readTimeout);
        this.restClient = RestClient.builder()
                .baseUrl(apiUrl)
                .requestFactory(timeouts)
                .defaultHeader("Authorization", "Bearer " + (configured ? accessToken.trim() : ""))
                .build();
    }

    public boolean isConfigured() {
        return configured;
    }

    /** Crea una preferencia de pago y devuelve su id y el link (init_point). */
    public Preference createPreference(Map<String, Object> body) {
        ensureConfigured();
        try {
            Map<?, ?> response = restClient.post()
                    .uri("/checkout/preferences")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(Map.class);
            if (response == null || response.get("init_point") == null) {
                throw new MercadoPagoUnavailableException(UNAVAILABLE);
            }
            return new Preference(String.valueOf(response.get("id")), String.valueOf(response.get("init_point")));
        } catch (RestClientResponseException e) {
            log.error("Mercado Pago rechazó la preferencia ({}): {}", e.getStatusCode(), e.getResponseBodyAsString());
            throw new MercadoPagoUnavailableException(UNAVAILABLE, e);
        } catch (RestClientException e) {
            log.error("Error al crear la preferencia de Mercado Pago", e);
            throw new MercadoPagoUnavailableException(UNAVAILABLE, e);
        }
    }

    /** Consulta un pago en Mercado Pago. Es la única fuente confiable de su estado. */
    public Payment getPayment(String paymentId) {
        ensureConfigured();
        try {
            Map<?, ?> response = restClient.get()
                    .uri("/v1/payments/{id}", paymentId)
                    .retrieve()
                    .body(Map.class);
            if (response == null) {
                throw new MercadoPagoUnavailableException(UNAVAILABLE);
            }
            return toPayment(response);
        } catch (RestClientResponseException e) {
            if (e.getStatusCode().value() == 404) {
                return null;
            }
            log.error("Error al consultar el pago {} en Mercado Pago ({})", paymentId, e.getStatusCode());
            throw new MercadoPagoUnavailableException(UNAVAILABLE, e);
        } catch (RestClientException e) {
            log.error("Error al consultar el pago {} en Mercado Pago", paymentId, e);
            throw new MercadoPagoUnavailableException(UNAVAILABLE, e);
        }
    }

    /** Pagos de un pedido, buscados por su referencia (el código del pedido). Los más nuevos primero. */
    public java.util.List<Payment> findPaymentsByReference(String externalReference) {
        ensureConfigured();
        try {
            Map<?, ?> response = restClient.get()
                    .uri(uri -> uri.path("/v1/payments/search")
                            .queryParam("external_reference", externalReference)
                            .queryParam("sort", "date_created")
                            .queryParam("criteria", "desc")
                            .build())
                    .retrieve()
                    .body(Map.class);
            if (response == null || !(response.get("results") instanceof java.util.List<?> results)) {
                return java.util.List.of();
            }
            return results.stream()
                    .filter(Map.class::isInstance)
                    .map(r -> toPayment((Map<?, ?>) r))
                    .toList();
        } catch (RestClientException e) {
            log.error("Error al buscar los pagos del pedido {} en Mercado Pago", externalReference, e);
            throw new MercadoPagoUnavailableException(UNAVAILABLE, e);
        }
    }

    /**
     * Devuelve el pago completo. La clave de idempotencia hace que reintentar no devuelva dos veces.
     * Si Mercado Pago lo rechaza (sin saldo, plazo vencido...), lanza la excepción con su motivo.
     */
    public String refund(String paymentId, String idempotencyKey) {
        ensureConfigured();
        try {
            Map<?, ?> response = restClient.post()
                    .uri("/v1/payments/{id}/refunds", paymentId)
                    .header("X-Idempotency-Key", idempotencyKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of())
                    .retrieve()
                    .body(Map.class);
            if (response == null || response.get("id") == null) {
                throw new MercadoPagoUnavailableException(UNAVAILABLE);
            }
            return String.valueOf(response.get("id"));
        } catch (RestClientResponseException e) {
            log.error("Mercado Pago rechazó la devolución del pago {} ({}): {}",
                    paymentId, e.getStatusCode(), e.getResponseBodyAsString());
            throw new MercadoPagoUnavailableException(
                    "Mercado Pago no aceptó la devolución (" + e.getStatusCode().value()
                            + "). Revisá el saldo de tu cuenta o devolvelo desde Mercado Pago. El pedido no se canceló.", e);
        } catch (RestClientException e) {
            log.error("Error al devolver el pago {} en Mercado Pago", paymentId, e);
            throw new MercadoPagoUnavailableException(
                    "No pudimos conectar con Mercado Pago para la devolución. El pedido no se canceló; intentá de nuevo.", e);
        }
    }

    private static Payment toPayment(Map<?, ?> response) {
        Object amount = response.get("transaction_amount");
        return new Payment(
                String.valueOf(response.get("id")),
                (String) response.get("status"),
                (String) response.get("external_reference"),
                amount == null ? null : new BigDecimal(amount.toString()),
                (String) response.get("currency_id"));
    }

    private void ensureConfigured() {
        if (!configured) {
            throw new MercadoPagoUnavailableException(
                    "El pago con Mercado Pago no está disponible en este momento. Podés pagar por transferencia o escribirnos por WhatsApp.");
        }
    }

    public record Preference(String id, String url) {
    }

    public record Payment(String id, String status, String externalReference,
                          BigDecimal amount, String currency) {

        public boolean isApproved() {
            return "approved".equals(status);
        }

        /** La plata volvió al cliente. */
        public boolean isReversed() {
            return "refunded".equals(status) || "charged_back".equals(status);
        }
    }
}
