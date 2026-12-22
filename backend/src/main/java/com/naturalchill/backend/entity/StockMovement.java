package com.naturalchill.backend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/** Un cambio de stock de un producto: cuánto, por qué, quién y cuándo. */
@Entity
@Table(name = "stock_movements", indexes = @Index(columnList = "product_id"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StockMovement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    /** En la unidad del producto (gramos o unidades): negativo si salió, positivo si entró. */
    @Column(name = "quantity_change", nullable = false)
    private Integer change;

    @Column(nullable = false)
    private Integer stockAfter;

    @Column(nullable = false, length = 120)
    private String reason;

    /** Email del admin, o "Tienda online" si lo hizo un cliente o el sistema. */
    @Column(nullable = false, length = 120)
    private String actor;

    @Column(nullable = false)
    private LocalDateTime createdAt;
}
