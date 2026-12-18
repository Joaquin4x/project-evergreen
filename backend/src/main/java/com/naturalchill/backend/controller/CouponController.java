package com.naturalchill.backend.controller;

import com.naturalchill.backend.dto.CouponDTO;
import com.naturalchill.backend.exception.TooManyRequestsException;
import com.naturalchill.backend.security.RateLimiter;
import com.naturalchill.backend.service.CouponService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/coupons")
public class CouponController {

    private final CouponService couponService;
    private final RateLimiter limiter;

    public CouponController(CouponService couponService, RateLimiter limiter) {
        this.couponService = couponService;
        this.limiter = limiter;
    }

    public record CheckRequest(
            @NotBlank(message = "Escribí el código del cupón")
            @Size(max = 40, message = "Ese cupón no existe o ya no está disponible.") String code,
            @NotNull(message = "Falta el subtotal") @PositiveOrZero(message = "El subtotal no es válido") BigDecimal subtotal,
            /** Solo hace falta para los cupones personales. */
            String email) {
    }

    /** Checkout: público, con tope de intentos para que no se adivinen códigos. */
    @PostMapping("/check")
    public Map<String, BigDecimal> check(@Valid @RequestBody CheckRequest request, HttpServletRequest http) {
        limit(limiter, http);
        return Map.of("discount", couponService.preview(request.code(), request.subtotal(), request.email()));
    }

    /** El mismo tope cuenta al crear pedidos con cupón: si no, se podría adivinar por ahí. */
    static void limit(RateLimiter limiter, HttpServletRequest http) {
        if (!limiter.tryAcquire("coupon:ip:" + RateLimiter.clientIp(http), 30, Duration.ofMinutes(15))) {
            throw new TooManyRequestsException();
        }
    }

    // ----- Admin (protegido en SecurityConfig) -----

    @GetMapping
    public List<CouponDTO> findAll() {
        return couponService.findAll();
    }

    @PostMapping
    public CouponDTO create(@Valid @RequestBody CouponDTO dto) {
        return couponService.create(dto);
    }

    @PutMapping("/{id}")
    public CouponDTO update(@PathVariable Long id, @Valid @RequestBody CouponDTO dto) {
        return couponService.update(id, dto);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        couponService.delete(id);
    }
}
