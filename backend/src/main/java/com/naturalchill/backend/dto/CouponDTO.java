package com.naturalchill.backend.dto;

import com.naturalchill.backend.entity.Coupon;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Cupón tal como lo ve y edita el admin. `id`, `uses` y `email` se ignoran al guardar. */
public record CouponDTO(
        Long id,

        @NotNull(message = "El código es obligatorio")
        @Pattern(regexp = "\\s*[A-Za-z0-9-]{3,30}\\s*", message = "El código lleva de 3 a 30 letras, números o guiones")
        String code,

        boolean percentage,

        @NotNull(message = "El descuento es obligatorio")
        @DecimalMin(value = "1", message = "El descuento debe ser 1 o más")
        @Digits(integer = 8, fraction = 0, message = "El descuento debe ser un número entero")
        BigDecimal amount,

        @DecimalMin(value = "0", message = "La compra mínima no puede ser negativa")
        @Digits(integer = 8, fraction = 2, message = "La compra mínima no es válida")
        BigDecimal minimumSubtotal,

        LocalDate expiresOn,

        @Min(value = 1, message = "El límite de usos debe ser 1 o más")
        Integer maxUses,

        Integer uses,

        /** Dueño del cupón de bienvenida; null si es para cualquiera. */
        String email,

        boolean active) {

    public static CouponDTO from(Coupon c) {
        return new CouponDTO(c.getId(), c.getCode(), c.isPercentage(), c.getAmount(), c.getMinimumSubtotal(),
                c.getExpiresOn(), c.getMaxUses(), c.getUses(), c.getEmail(), c.isActive());
    }
}
