package com.naturalchill.backend.service;

import com.naturalchill.backend.entity.Product;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

class MixRulesTest {

    private static MixRules.Part part(String role, int grams) {
        Product product = Product.builder().name(role).mixRole(role).build();
        return new MixRules.Part(product, grams);
    }

    private static void ok(MixRules.Part... parts) {
        assertDoesNotThrow(() -> MixRules.validate(List.of(parts)));
    }

    private static void rejected(MixRules.Part... parts) {
        assertThrows(IllegalArgumentException.class, () -> MixRules.validate(List.of(parts)));
    }

    @Test
    void typicalMixIsAccepted() {
        ok(part("BASE", 350), part("SEED", 50), part("SEED", 25), part("SWEET", 75));
        ok(part(null, 500)); // sin tipo cuenta como base
        ok(part("BASE", 50), part("SEED", 50)); // justo la mitad
    }

    @Test
    void capsAreEnforced() {
        rejected(part("BASE", 300), part("SEED", 75)); // más de 50 g de una semilla
        rejected(part("BASE", 300), part("SEED", 50), part("SEED", 50), part("SEED", 25)); // más de 100 g de semillas
        rejected(part("BASE", 300), part("SWEET", 175)); // más de 150 g de dulces
        rejected(part("BASE", 100), part("SEED", 50), part("SWEET", 75)); // la base no llega a la mitad
        rejected(part("SEED", 50)); // solo semillas
    }
}
