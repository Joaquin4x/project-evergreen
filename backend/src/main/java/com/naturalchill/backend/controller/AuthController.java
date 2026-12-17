package com.naturalchill.backend.controller;

import com.naturalchill.backend.dto.RegisterRequestDTO;
import com.naturalchill.backend.dto.AuthResponseDTO;
import com.naturalchill.backend.dto.LoginRequestDTO;
import com.naturalchill.backend.dto.UserResponseDTO;
import com.naturalchill.backend.dto.ForgotPasswordRequest;
import com.naturalchill.backend.dto.ResetPasswordRequest;
import com.naturalchill.backend.exception.TooManyRequestsException;
import com.naturalchill.backend.security.RateLimiter;
import com.naturalchill.backend.service.AuthService;
import com.naturalchill.backend.service.PasswordResetService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.util.Locale;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final AuthService authService;
    private final PasswordResetService passwordResetService;
    private final RateLimiter limiter;

    public AuthController(AuthService authService, PasswordResetService passwordResetService, RateLimiter limiter) {
        this.authService = authService;
        this.passwordResetService = passwordResetService;
        this.limiter = limiter;
    }

    private static final Duration WINDOW = Duration.ofMinutes(15);

    /** Corta con 429 si la IP o el email pasaron su límite en los últimos 15 minutos. */
    private void limit(String action, HttpServletRequest http, int perIp, String email, int perEmail) {
        boolean ipOk = limiter.tryAcquire(action + ":ip:" + RateLimiter.clientIp(http), perIp, WINDOW);
        boolean emailOk = email == null
                || limiter.tryAcquire(action + ":email:" + email.trim().toLowerCase(Locale.ROOT), perEmail, WINDOW);
        if (!ipOk || !emailOk) {
            throw new TooManyRequestsException();
        }
    }

    /** Siempre 204: no revela si el email tiene cuenta. */
    @PostMapping("/forgot-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void forgotPassword(@Valid @RequestBody ForgotPasswordRequest request, HttpServletRequest http) {
        limit("forgot", http, 10, null, 0);
        // Pasado el límite por email no se manda otro mail, pero la respuesta es la misma.
        if (limiter.tryAcquire("forgot:email:" + request.getEmail().trim().toLowerCase(Locale.ROOT), 3, WINDOW)) {
            passwordResetService.requestReset(request.getEmail());
        }
    }

    @PostMapping("/reset-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void resetPassword(@Valid @RequestBody ResetPasswordRequest request, HttpServletRequest http) {
        limit("reset", http, 10, null, 0);
        passwordResetService.resetPassword(request.getToken(), request.getPassword());
    }

    @PostMapping("/login")
    public AuthResponseDTO login(
            @Valid @RequestBody LoginRequestDTO request, HttpServletRequest http) {
        limit("login", http, 30, request.getEmail(), 10);
        return authService.login(request);
    }

    @GetMapping("/me")
    public UserResponseDTO me(Authentication authentication) {
        return authService.getAuthenticatedUser(authentication);
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponseDTO register(
            @Valid @RequestBody RegisterRequestDTO request, HttpServletRequest http) {
        limit("register", http, 5, null, 0);
        return authService.register(request);
    }
    
}