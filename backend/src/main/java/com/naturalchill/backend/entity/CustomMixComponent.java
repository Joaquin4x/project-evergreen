package com.naturalchill.backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import lombok.*;

@Entity
@Table(name = "custom_mix_components")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomMixComponent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "custom_mix_id", nullable = false)
    private CustomMix customMix;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Min(value = 1, message = "Los gramos deben ser mayores a 0")
    @Column(nullable = false)
    private Integer grams;
}