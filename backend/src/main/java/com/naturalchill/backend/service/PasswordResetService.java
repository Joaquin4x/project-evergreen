package com.naturalchill.backend.service;

import com.naturalchill.backend.entity.User;
import com.naturalchill.backend.notification.PasswordResetMailer;
import com.naturalchill.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;

/**
 * Recuperar contraseña con un link de un solo uso que vence en una hora.
 * En la base solo queda el hash del código: quien lea la base no puede usar el link.
 */
@Service
public class PasswordResetService {

    static final int VALID_MINUTES = 60;
    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final PasswordResetMailer mailer;

    public PasswordResetService(UserRepository userRepository, PasswordEncoder passwordEncoder, PasswordResetMailer mailer) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.mailer = mailer;
    }

    /** Responde igual exista o no la cuenta, para no revelar qué emails están registrados. */
    @Transactional
    public void requestReset(String email) {
        userRepository.findByEmailIgnoreCase(email.trim().toLowerCase(Locale.ROOT))
                .filter(user -> Boolean.TRUE.equals(user.getActive()))
                .ifPresent(user -> {
                    byte[] bytes = new byte[32];
                    RANDOM.nextBytes(bytes);
                    String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
                    user.setResetTokenHash(hash(token));
                    user.setResetTokenExpiresAt(LocalDateTime.now().plusMinutes(VALID_MINUTES));
                    mailer.send(user.getEmail(), user.getFirstName(), token, VALID_MINUTES);
                });
    }

    @Transactional
    public void resetPassword(String token, String newPassword) {
        User user = userRepository.findByResetTokenHash(hash(token.trim()))
                .filter(u -> u.getResetTokenExpiresAt() != null
                        && u.getResetTokenExpiresAt().isAfter(LocalDateTime.now()))
                .orElseThrow(() -> new IllegalArgumentException(
                        "El link venció o ya se usó. Pedí uno nuevo desde \"¿Olvidaste tu contraseña?\"."));
        user.setPassword(passwordEncoder.encode(newPassword));
        user.setResetTokenHash(null);
        user.setResetTokenExpiresAt(null);
    }

    static String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
