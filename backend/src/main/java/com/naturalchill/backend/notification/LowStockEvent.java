package com.naturalchill.backend.notification;

import com.naturalchill.backend.entity.Product;

import java.util.List;

/** Productos que un pedido dejó por debajo del umbral de stock bajo. */
public record LowStockEvent(List<Item> items) {

    public static final int MIN_GRAMS = 500;
    public static final int MIN_UNITS = 3;

    public record Item(String name, int stock, boolean grams) {
        public String stockLabel() {
            return grams ? stock + " g" : stock + (stock == 1 ? " unidad" : " unidades");
        }
    }

    /** Solo avisa cuando el stock cruza el umbral, así no llega un mail en cada pedido. */
    public static Item crossed(Product product, int before) {
        boolean grams = "GRAMS".equals(product.getStockUnit());
        int limit = grams ? MIN_GRAMS : MIN_UNITS;
        int after = product.getStock();
        if (!Boolean.TRUE.equals(product.getActive()) || before < limit || after >= limit) {
            return null;
        }
        return new Item(product.getName(), after, grams);
    }
}
