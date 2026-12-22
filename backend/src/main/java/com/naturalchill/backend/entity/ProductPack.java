package com.naturalchill.backend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

/**
 * Paquete de un producto a granel: un peso (por ejemplo 250 g o 1 kg) con su precio.
 * Al venderse descuenta ese peso del stock del producto, que se cuenta en gramos.
 */
@Entity
@Table(name = "product_packs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductPack {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(nullable = false)
    private Integer grams;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    /** Bolsa, etiqueta o frasco de este paquete; se suma al costo de cada venta. Null si no se cargó. */
    @Column(precision = 10, scale = 2)
    private BigDecimal packagingCost;
}
