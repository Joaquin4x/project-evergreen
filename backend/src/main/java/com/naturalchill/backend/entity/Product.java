package com.naturalchill.backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false)
    private String name;

    @Column(length = 1000)
    private String description;

    private String imageUrl;

    @Column(nullable = false)
    @Min(0)
    private Integer stock;

    @Column(nullable = false)
    private Integer minimumStock;

    @Column(name = "product_type", nullable = false)
    @Builder.Default
    private String productType = "NORMAL";

    @Column(name = "stock_unit", nullable = false)
    @Builder.Default
    private String stockUnit = "UNITS";

    @Builder.Default
    @Column(nullable = false)
    private Boolean active = false;

    /** Se muestra en "Elegidos por nuestros clientes" de la home. */
    @Builder.Default
    @Column(nullable = false, columnDefinition = "bit default 0")
    private Boolean featured = false;

    @NotNull(message = "El precio es obligatorio")
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @PrePersist
    public void prePersist() {
        if (active == null) {
            active = true;
        }

        if (productType == null) {
            productType = "NORMAL";
        }

        if (featured == null) {
            featured = false;
        }

        if (stockUnit == null) {
            stockUnit = "UNITS";
        }
    }
}