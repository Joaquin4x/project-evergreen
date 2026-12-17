package com.naturalchill.backend.service;

import com.naturalchill.backend.entity.Product;

import java.util.List;

/**
 * Topes de "Armá tu mix" según el tipo de cada ingrediente (los repite frontend/src/utils/mixRules.js):
 * la base de frutos secos es al menos la mitad, hasta 100 g de semillas (50 g de cada una)
 * y hasta 150 g de extras dulces.
 */
public final class MixRules {

    public static final int MAX_SEEDS_GRAMS = 100;
    public static final int MAX_SEED_GRAMS_EACH = 50;
    public static final int MAX_SWEET_GRAMS = 150;

    public record Part(Product product, int grams) {
    }

    private MixRules() {
    }

    public static void validate(List<Part> parts) {
        int base = 0;
        int seeds = 0;
        int sweet = 0;
        for (Part part : parts) {
            switch (part.product().mixRoleOrDefault()) {
                case Product.MIX_ROLE_SEED -> {
                    if (part.grams() > MAX_SEED_GRAMS_EACH) {
                        throw new IllegalArgumentException("Podés sumar hasta " + MAX_SEED_GRAMS_EACH
                                + " g de " + part.product().getName() + ".");
                    }
                    seeds += part.grams();
                }
                case Product.MIX_ROLE_SWEET -> sweet += part.grams();
                default -> base += part.grams();
            }
        }
        if (seeds > MAX_SEEDS_GRAMS) {
            throw new IllegalArgumentException("Un mix puede llevar hasta " + MAX_SEEDS_GRAMS + " g de semillas.");
        }
        if (sweet > MAX_SWEET_GRAMS) {
            throw new IllegalArgumentException("Un mix puede llevar hasta " + MAX_SWEET_GRAMS + " g de extras dulces.");
        }
        if (base < seeds + sweet) {
            throw new IllegalArgumentException("Los frutos secos tienen que ser al menos la mitad del mix.");
        }
    }
}
