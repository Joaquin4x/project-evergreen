package com.naturalchill.backend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

/**
 * Línea de un pedido: o un producto del catálogo, o una mezcla personalizada.
 * Nombre y precio se guardan tal como se cobraron, aunque el producto cambie después.
 */
@Entity
@Table(name = "order_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id")
    private Product product;

    @ManyToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinColumn(name = "custom_mix_id")
    private CustomMix customMix;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(nullable = false)
    private Integer quantity;

    /** Peso del paquete vendido (250, 500 o 1000 g); null si no se vendió por paquete. */
    @Column(name = "pack_grams")
    private Integer packGrams;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal unitPrice;

    /** Costo por unidad al momento de la venta; null si algún producto no lo tenía cargado. */
    @Column(precision = 10, scale = 2)
    private BigDecimal unitCost;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal subtotal;
}
