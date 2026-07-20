package com.naturalchill.backend.controller;

import com.naturalchill.backend.dto.RegisterRequestDTO;
import com.naturalchill.backend.dto.AuthResponseDTO;
import com.naturalchill.backend.dto.LoginRequestDTO;
import com.naturalchill.backend.dto.UserResponseDTO;
import com.naturalchill.backend.service.AuthService;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public AuthResponseDTO login(
            @Valid @RequestBody LoginRequestDTO request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    public UserResponseDTO me(Authentication authentication) {
        return authService.getAuthenticatedUser(authentication);
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponseDTO register(
            @Valid @RequestBody RegisterRequestDTO request) {
        return authService.register(request);
    }
    
}