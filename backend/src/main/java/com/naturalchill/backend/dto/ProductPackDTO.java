package com.naturalchill.backend.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/** Un paquete de un producto a granel: peso en gramos, precio y costo del envase. */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProductPackDTO {

    @NotNull(message = "Indicá el peso del paquete")
    @Min(value = 10, message = "Un paquete pesa al menos 10 g")
    @Max(value = 25000, message = "Un paquete pesa como máximo 25 kg")
    private Integer grams;

    @NotNull(message = "Indicá el precio del paquete")
    @DecimalMin(value = "0.01", message = "El precio del paquete debe ser mayor a 0")
    private BigDecimal price;

    /** Solo lo ve el admin. Si no viene, se conserva el que tenía el paquete. */
    @DecimalMin(value = "0", message = "El costo del envase no puede ser negativo")
    @Digits(integer = 8, fraction = 2, message = "El costo del envase no es válido")
    private BigDecimal packagingCost;
}
