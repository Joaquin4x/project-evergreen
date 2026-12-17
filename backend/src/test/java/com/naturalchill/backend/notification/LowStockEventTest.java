package com.naturalchill.backend.notification;

import com.naturalchill.backend.entity.Product;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class LowStockEventTest {

    private static Product product(String unit, int stockAfter, boolean active) {
        Product p = new Product();
        p.setName("Almendras");
        p.setStockUnit(unit);
        p.setStock(stockAfter);
        p.setActive(active);
        return p;
    }

    @Test
    void gramsAlertOnlyWhenCrossingBelow500() {
        assertEquals("499 g", LowStockEvent.crossed(product("GRAMS", 499, true), 500).stockLabel());
        assertNull(LowStockEvent.crossed(product("GRAMS", 500, true), 800));
        assertNull(LowStockEvent.crossed(product("GRAMS", 300, true), 450));
    }

    @Test
    void unitsAlertOnlyWhenCrossingBelow3() {
        assertEquals("2 unidades", LowStockEvent.crossed(product("UNITS", 2, true), 3).stockLabel());
        assertEquals("0 unidades", LowStockEvent.crossed(product("UNITS", 0, true), 5).stockLabel());
        assertEquals("1 unidad", LowStockEvent.crossed(product("UNITS", 1, true), 4).stockLabel());
        assertNull(LowStockEvent.crossed(product("UNITS", 3, true), 4));
        assertNull(LowStockEvent.crossed(product("UNITS", 1, true), 2));
    }

    @Test
    void inactiveProductsDoNotAlert() {
        assertNull(LowStockEvent.crossed(product("UNITS", 0, false), 5));
    }
}
