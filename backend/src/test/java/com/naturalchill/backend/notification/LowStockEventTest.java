package com.naturalchill.backend.notification;

import com.naturalchill.backend.entity.Product;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class LowStockEventTest {

    private static Product product(String unit, int minimum, int stockAfter, boolean active) {
        Product p = new Product();
        p.setName("Almendras");
        p.setStockUnit(unit);
        p.setMinimumStock(minimum);
        p.setStock(stockAfter);
        p.setActive(active);
        return p;
    }

    @Test
    void alertsWhenReachingTheProductMinimum() {
        assertEquals("1000 g", LowStockEvent.crossed(product("GRAMS", 1000, 1000, true), 1001).stockLabel());
        assertEquals("1 unidad", LowStockEvent.crossed(product("UNITS", 3, 1, true), 4).stockLabel());
        assertNull(LowStockEvent.crossed(product("GRAMS", 1000, 1001, true), 1500));
    }

    @Test
    void doesNotRepeatWhenAlreadyLow() {
        assertNull(LowStockEvent.crossed(product("UNITS", 3, 2, true), 3));
    }

    @Test
    void zeroMinimumAlertsWhenSoldOut() {
        assertEquals("0 unidades", LowStockEvent.crossed(product("UNITS", 0, 0, true), 2).stockLabel());
        assertNull(LowStockEvent.crossed(product("UNITS", 0, 1, true), 2));
    }

    @Test
    void inactiveProductsDoNotAlert() {
        assertNull(LowStockEvent.crossed(product("UNITS", 3, 0, false), 5));
    }
}
