package com.naturalchill.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.*;

/** Ingrediente de un mix guardado. Guarda el id del producto: si el producto se borra, el ingrediente se omite al cargar. */
@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SavedMixItem {

    @Column(name = "product_id", nullable = false)
    private Long productId;

    @Column(nullable = false)
    private Integer grams;
}
