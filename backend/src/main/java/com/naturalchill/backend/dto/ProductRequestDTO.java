package com.naturalchill.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
public class ProductRequestDTO {

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 255, message = "El nombre no puede superar los 255 caracteres")
    private String name;

    @Size(max = 1000, message = "La descripción no puede superar los 1000 caracteres")
    private String description;

    private String imageUrl;

    /** Obligatorio al crear. Al editar, si no viene se conserva. */
    @Min(value = 0, message = "El stock no puede ser negativo")
    private Integer stock;

    /** El stock que vio el admin al editar: si mientras tanto hubo una venta, no se pisa. */
    private Integer expectedStock;

    @NotNull(message = "El stock mínimo es obligatorio")
    @Min(value = 0, message = "El stock mínimo no puede ser negativo")
    private Integer minimumStock;

    @NotNull(message = "El precio es obligatorio")
    @DecimalMin(value = "0.01", message = "El precio debe ser mayor a 0")
    private BigDecimal price;

    /** Costo por unidad (o cada 100 g a granel). Opcional: si no viene, se conserva. */
    @DecimalMin(value = "0.01", message = "El costo debe ser mayor a 0")
    @Digits(integer = 8, fraction = 2, message = "El costo no es válido")
    private BigDecimal cost;

    /** Paquetes (solo productos a granel). Vacío o ausente = se vende de a 100 g. */
    @Size(max = 8, message = "Un producto puede tener como máximo 8 paquetes")
    private List<@Valid @NotNull ProductPackDTO> packs;

    /** El cliente elige con sal o sin sal. Opcional: si no viene, se conserva (o false al crear). */
    private Boolean saltChoice;

    /** Se puede usar en "Armá tu mix". Opcional: si no viene, se conserva (o false al crear). */
    private Boolean mixIngredient;

    /** Tipo en "Armá tu mix": BASE, SEED o SWEET. Opcional: si no viene, se conserva (o BASE al crear). */
    @Pattern(regexp = "BASE|SEED|SWEET", message = "El tipo en el mix debe ser BASE, SEED o SWEET")
    private String mixRole;

    @NotNull(message = "El producto debe tener una categoría")
    private Long categoryId;

    /** UNITS (stock en unidades) o GRAMS (stock en gramos, precio por 100 g). Opcional: por defecto UNITS. */
    @Pattern(regexp = "UNITS|GRAMS", message = "La unidad de stock debe ser UNITS o GRAMS")
    private String stockUnit;

    /** NORMAL o MIX (mezcla ya armada, no se puede usar como ingrediente). Opcional: por defecto NORMAL. */
    @Pattern(regexp = "NORMAL|MIX", message = "El tipo de producto debe ser NORMAL o MIX")
    private String productType;
}
