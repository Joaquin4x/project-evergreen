package com.naturalchill.backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import lombok.*;

@Entity
@Table(name = "mix_components")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MixComponent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "mix_product_id", nullable = false)
    private Product mixProduct;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Min(value = 1, message = "Los gramos deben ser mayores a 0")
    @Column(nullable = false)
    private Integer grams;
}