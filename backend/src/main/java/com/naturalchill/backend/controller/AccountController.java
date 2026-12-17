package com.naturalchill.backend.controller;

import com.naturalchill.backend.dto.OrderResponseDTO;
import com.naturalchill.backend.dto.SavedMixDTO;
import com.naturalchill.backend.dto.SavedMixRequest;
import com.naturalchill.backend.service.OrderService;
import com.naturalchill.backend.service.SavedMixService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Cuenta del cliente que inició sesión: sus pedidos y sus mixes guardados (requiere token, ver SecurityConfig). */
@RestController
@RequestMapping("/api/me")
public class AccountController {

    private final OrderService orderService;
    private final SavedMixService savedMixService;

    public AccountController(OrderService orderService, SavedMixService savedMixService) {
        this.orderService = orderService;
        this.savedMixService = savedMixService;
    }

    @GetMapping("/orders")
    public List<OrderResponseDTO> orders(Authentication auth) {
        return orderService.findByUser(auth.getName());
    }

    @GetMapping("/mixes")
    public List<SavedMixDTO> mixes(Authentication auth) {
        return savedMixService.list(auth.getName());
    }

    @PostMapping("/mixes")
    @ResponseStatus(HttpStatus.CREATED)
    public SavedMixDTO saveMix(Authentication auth, @Valid @RequestBody SavedMixRequest request) {
        return savedMixService.create(auth.getName(), request);
    }

    @DeleteMapping("/mixes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMix(Authentication auth, @PathVariable Long id) {
        savedMixService.delete(auth.getName(), id);
    }
}
