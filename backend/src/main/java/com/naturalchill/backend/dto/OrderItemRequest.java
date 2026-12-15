package com.naturalchill.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

/**
 * Una línea del carrito: o bien productId (producto del catálogo),
 * o bien components (mezcla personalizada). Nunca ambos.
 */
@Getter
@Setter
public class OrderItemRequest {

    private Long productId;

    @Size(max = 20, message = "Una mezcla admite como máximo 20 ingredientes")
    private List<@Valid @NotNull MixComponentRequest> components;

    /** Tamaño del paquete en gramos (250, 500 o 1000), para productos que se venden en paquetes. */
    private Integer grams;

    /** Con sal (true) o sin sal (false), para productos que ofrecen esa opción. */
    private Boolean salted;

    @NotNull(message = "La cantidad es obligatoria")
    @Min(value = 1, message = "La cantidad debe ser al menos 1")
    @Max(value = 1000, message = "Cantidad demasiado grande")
    private Integer quantity;
}
