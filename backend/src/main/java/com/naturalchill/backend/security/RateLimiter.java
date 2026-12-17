package com.naturalchill.backend.security;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Cuenta intentos por clave (IP o email) en ventanas fijas de tiempo.
 * shortcut: vive en memoria de un solo servidor y se reinicia con cada deploy; si se agregan
 * más réplicas en Railway, pasar los contadores a la base o a Redis.
 */
@Component
public class RateLimiter {

    private static final int MAX_KEYS = 50_000;

    private record Window(long start, int count) {
    }

    private final Map<String, Window> windows = new ConcurrentHashMap<>();
    private final Clock clock;

    public RateLimiter() {
        this(Clock.systemUTC());
    }

    RateLimiter(Clock clock) {
        this.clock = clock;
    }

    /** Suma un intento y dice si todavía está dentro del límite. */
    public boolean tryAcquire(String key, int max, Duration window) {
        long now = clock.millis();
        long length = window.toMillis();
        if (windows.size() > MAX_KEYS) {
            windows.values().removeIf(w -> now - w.start() >= length);
        }
        Window current = windows.compute(key, (k, w) ->
                w == null || now - w.start() >= length ? new Window(now, 1) : new Window(w.start(), w.count() + 1));
        return current.count() <= max;
    }

    /**
     * IP del cliente. Railway agrega la IP real al final de X-Forwarded-For; los valores
     * anteriores los puede escribir cualquiera, así que se usa el último.
     */
    public static String clientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            String[] parts = forwarded.split(",");
            return parts[parts.length - 1].trim();
        }
        return request.getRemoteAddr();
    }
}
