package com.naturalchill.backend.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

/**
 * Envía mensajes de plantilla por la API oficial de WhatsApp (Meta Cloud API).
 * Sin token, número emisor o destinatarios configurados, {@link #isConfigured()} es false
 * y no se llama a nada.
 */
@Component
public class WhatsAppClient {

    private static final Logger log = LoggerFactory.getLogger(WhatsAppClient.class);

    private final RestClient restClient;
    private final String phoneNumberId;
    private final List<String> adminNumbers;
    private final String template;
    private final String language;
    private final boolean configured;

    public WhatsAppClient(
            @Value("${whatsapp.token:}") String token,
            @Value("${whatsapp.phone-number-id:}") String phoneNumberId,
            @Value("${whatsapp.admin-numbers:}") String adminNumbers,
            @Value("${whatsapp.template:nuevo_pedido}") String template,
            @Value("${whatsapp.language:es}") String language,
            @Value("${whatsapp.api-url:https://graph.facebook.com/v23.0}") String apiUrl) {
        this.phoneNumberId = phoneNumberId == null ? "" : phoneNumberId.trim();
        // Números en formato internacional sin "+" ni espacios, separados por coma (ej. 59899123456).
        this.adminNumbers = Arrays.stream(adminNumbers == null ? new String[0] : adminNumbers.split(","))
                .map(n -> n.replaceAll("[^0-9]", ""))
                .filter(n -> !n.isEmpty())
                .toList();
        this.template = template.trim();
        this.language = language.trim();
        boolean hasToken = token != null && !token.isBlank();
        this.configured = hasToken && !this.phoneNumberId.isEmpty() && !this.adminNumbers.isEmpty();
        this.restClient = RestClient.builder()
                .baseUrl(apiUrl)
                .defaultHeader("Authorization", "Bearer " + (hasToken ? token.trim() : ""))
                .build();
    }

    public boolean isConfigured() {
        return configured;
    }

    /**
     * Manda la plantilla con esos parámetros (en orden: {{1}}, {{2}}, ...) a cada número del admin.
     * Un fallo se registra y no se propaga: el pedido ya está guardado.
     */
    public void sendToAdmins(List<String> parameters) {
        if (!configured) {
            return;
        }
        List<Map<String, String>> params = parameters.stream()
                .map(p -> Map.of("type", "text", "text", sanitize(p)))
                .toList();
        for (String to : adminNumbers) {
            Map<String, Object> body = Map.of(
                    "messaging_product", "whatsapp",
                    "to", to,
                    "type", "template",
                    "template", Map.of(
                            "name", template,
                            "language", Map.of("code", language),
                            "components", List.of(Map.of("type", "body", "parameters", params))));
            try {
                restClient.post()
                        .uri("/{phoneNumberId}/messages", phoneNumberId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(body)
                        .retrieve()
                        .toBodilessEntity();
            } catch (RestClientResponseException e) {
                log.error("WhatsApp rechazó el aviso a ...{} ({}): {}",
                        lastDigits(to), e.getStatusCode(), e.getResponseBodyAsString());
            } catch (RestClientException e) {
                log.error("No se pudo enviar el aviso de WhatsApp a ...{}", lastDigits(to), e);
            }
        }
    }

    /** WhatsApp no admite saltos de línea, tabulaciones ni más de 4 espacios seguidos en un parámetro. */
    static String sanitize(String value) {
        String text = value == null || value.isBlank() ? "-" : value;
        text = text.replaceAll("[\\r\\n\\t]+", " ").replaceAll(" {2,}", " ").trim();
        return text.length() > 900 ? text.substring(0, 897) + "..." : text;
    }

    private static String lastDigits(String number) {
        return number.length() <= 3 ? number : number.substring(number.length() - 3);
    }
}
