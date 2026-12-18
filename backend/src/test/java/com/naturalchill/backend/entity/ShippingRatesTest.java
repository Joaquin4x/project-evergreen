package com.naturalchill.backend.entity;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ShippingRatesTest {

    @Test
    void chargesTheEditedCostUntilTheFreeShippingAmount() {
        ShippingRates rates = new ShippingRates();
        rates.setInterior(new BigDecimal("300"));
        rates.setFreeFrom(new BigDecimal("2000"));

        assertEquals(new BigDecimal("300"), rates.costFor(ShippingMethod.INTERIOR, new BigDecimal("1999.99")));
        assertEquals(BigDecimal.ZERO, rates.costFor(ShippingMethod.INTERIOR, new BigDecimal("2000.00")));
        assertEquals(new BigDecimal("170"), rates.costFor(ShippingMethod.MONTEVIDEO, BigDecimal.ONE));
        assertEquals(BigDecimal.ZERO, rates.costFor(ShippingMethod.PICKUP, BigDecimal.ONE));
    }
}
