package com.naturalchill.backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MixComponentRequest {

    @NotNull(message = "Falta el producto del ingrediente")
    private Long productId;

    @NotNull(message = "Faltan los gramos del ingrediente")
    @Min(value = 1, message = "Los gramos deben ser mayores a 0")
    private Integer grams;
}
