package com.naturalchill.backend.entity;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

class ProductPackCostTest {

    private static Product almonds(String costPer100g) {
        Product product = new Product();
        product.setStockUnit("GRAMS");
        product.setCost(costPer100g == null ? null : new BigDecimal(costPer100g));
        product.getPacks().add(ProductPack.builder().product(product).grams(250).price(new BigDecimal("300"))
                .packagingCost(new BigDecimal("14")).build());
        product.getPacks().add(ProductPack.builder().product(product).grams(1000).price(new BigDecimal("799")).build());
        return product;
    }

    @Test
    void addsThePackagingToTheContent() {
        // 250 g a $50 cada 100 g = $125, más $14 de bolsa y etiqueta.
        assertEquals(0, almonds("50").packCost(250).compareTo(new BigDecimal("139")));
    }

    @Test
    void packWithoutPackagingCostsOnlyItsContent() {
        assertEquals(0, almonds("50").packCost(1000).compareTo(new BigDecimal("500")));
    }

    @Test
    void unknownWithoutProductCost() {
        assertNull(almonds(null).packCost(250));
    }
}
