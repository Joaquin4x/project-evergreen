package com.naturalchill.backend.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class ProductRequestDTO {

    private String name;

    private String description;

    private String imageUrl;

    private Integer stock;

    private Integer minimumStock;

    private BigDecimal price;

    private Long categoryId;
}