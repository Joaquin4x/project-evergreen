package com.naturalchill.backend.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@Builder
public class ProductResponseDTO {

    private Long id;

    private String name;

    private String description;

    private String imageUrl;

    private Integer stock;

    private Integer minimumStock;

    private Boolean active;

    /** Destacado en la home. */
    private Boolean featured;

    private BigDecimal price;

    /** Solo para el admin; null para el resto. */
    private BigDecimal cost;

    /** Paquetes a la venta, del más liviano al más pesado (vacío si no se vende por paquete). */
    private List<ProductPackDTO> packs;

    /** El cliente elige con sal o sin sal. */
    private Boolean saltChoice;

    /** Se puede usar en "Armá tu mix". */
    private Boolean mixIngredient;

    /** BASE, SEED o SWEET. */
    private String mixRole;

    private Long categoryId;

    private String categoryName;
    /** NORMAL o MIX. */
    private String productType;
    /** UNITS o GRAMS: en qué se cuenta el stock. Con GRAMS el precio es por cada 100 g. */
    private String stockUnit;
}