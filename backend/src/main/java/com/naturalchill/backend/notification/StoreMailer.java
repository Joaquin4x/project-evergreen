package com.naturalchill.backend.notification;

import jakarta.mail.internet.AddressException;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.BufferingClientHttpRequestFactory;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Envía los emails de la tienda. Con BREVO_API_KEY usa la API HTTPS de Brevo (Railway bloquea la
 * salida por SMTP); si no, usa SMTP (MAIL_HOST). Sin remitente (MAIL_FROM) no envía nada.
 */
@Component
public class StoreMailer {

    private final ObjectProvider<JavaMailSender> smtp;
    private final String smtpHost;
    private final String apiKey;
    private final InternetAddress from;
    private final InternetAddress replyTo;
    private final RestClient brevo;

    public StoreMailer(
            ObjectProvider<JavaMailSender> smtp,
            @Value("${spring.mail.host:}") String smtpHost,
            @Value("${app.mail.brevo-api-key:}") String apiKey,
            @Value("${app.mail.brevo-api-url:https://api.brevo.com}") String apiUrl,
            @Value("${app.mail.from:}") String from,
            @Value("${app.mail.reply-to:}") String replyTo) {
        this.smtp = smtp;
        this.smtpHost = smtpHost == null ? "" : smtpHost.trim();
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.from = parse(from, "MAIL_FROM");
        this.replyTo = parse(replyTo, "MAIL_REPLY_TO");
        SimpleClientHttpRequestFactory timeouts = new SimpleClientHttpRequestFactory();
        timeouts.setConnectTimeout(Duration.ofSeconds(10));
        timeouts.setReadTimeout(Duration.ofSeconds(15));
        // Con buffer el cuerpo se manda con Content-Length (no "chunked"), como espera cualquier API.
        this.brevo = RestClient.builder()
                .baseUrl(apiUrl)
                .requestFactory(new BufferingClientHttpRequestFactory(timeouts))
                .build();
    }

    public boolean isConfigured() {
        return from != null && (!apiKey.isEmpty() || !smtpHost.isEmpty());
    }

    /** Lanza una excepción si el envío falla; quien llama decide cómo registrarlo. */
    public void send(String to, String subject, String text, String html) throws Exception {
        if (!isConfigured()) {
            throw new IllegalStateException("Falta configurar MAIL_FROM y BREVO_API_KEY (o MAIL_HOST).");
        }
        if (!apiKey.isEmpty()) {
            sendWithBrevo(to, subject, text, html);
        } else {
            sendWithSmtp(to, subject, text, html);
        }
    }

    private void sendWithBrevo(String to, String subject, String text, String html) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("sender", contact(from));
        body.put("to", List.of(Map.of("email", to)));
        if (replyTo != null) {
            body.put("replyTo", contact(replyTo));
        }
        body.put("subject", subject);
        body.put("htmlContent", html);
        body.put("textContent", text);
        brevo.post()
                .uri("/v3/smtp/email")
                .header("api-key", apiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .accept(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .toBodilessEntity();
    }

    private void sendWithSmtp(String to, String subject, String text, String html) throws Exception {
        JavaMailSender sender = smtp.getIfAvailable();
        if (sender == null) {
            throw new IllegalStateException("No hay servidor SMTP configurado.");
        }
        MimeMessage message = sender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        helper.setFrom(from);
        if (replyTo != null) {
            helper.setReplyTo(replyTo);
        }
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(text, html);
        sender.send(message);
    }

    private static Map<String, String> contact(InternetAddress address) {
        return address.getPersonal() == null
                ? Map.of("email", address.getAddress())
                : Map.of("email", address.getAddress(), "name", address.getPersonal());
    }

    /** Acepta "Natural Chill <pedidos@tienda.com>" o solo el email. */
    private static InternetAddress parse(String value, String variable) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return new InternetAddress(value.trim(), false);
        } catch (AddressException e) {
            throw new IllegalArgumentException(variable + " no es un email válido: " + e.getMessage(), e);
        }
    }
}
