package com.naturalchill.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/**
 * Orígenes (la tienda) que pueden llamar a la API desde el navegador: la URL de la tienda
 * ({@code FRONTEND_URL}) más los que se agreguen en {@code CORS_ALLOWED_ORIGINS}, separados por coma
 * (por ejemplo el dominio con y sin "www", o una vista previa de Vercel).
 */
@Configuration
public class CorsConfig {

    @Bean
    public CorsConfigurationSource corsConfigurationSource(
            @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl,
            @Value("${app.cors.allowed-origins:}") String extraOrigins) {

        Set<String> origins = new LinkedHashSet<>();
        origins.add(normalize(frontendUrl));
        Arrays.stream(extraOrigins.split(","))
                .map(CorsConfig::normalize)
                .filter(origin -> !origin.isEmpty())
                .forEach(origins::add);

        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.copyOf(origins));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    /** Un origen es esquema + dominio (+ puerto), sin "/" final ni ruta. */
    private static String normalize(String url) {
        return url == null ? "" : url.trim().replaceAll("/+$", "");
    }
}
