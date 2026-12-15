package com.naturalchill.backend.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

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

    private Long categoryId;

    private String categoryName;
    /** NORMAL o MIX. */
    private String productType;
    /** UNITS o GRAMS: en qué se cuenta el stock. Con GRAMS el precio es por cada 100 g. */
    private String stockUnit;
}