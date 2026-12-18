package com.naturalchill.backend.notification;

import com.naturalchill.backend.entity.Product;

import java.util.List;

/** Productos que un pedido dejó en su stock mínimo o por debajo. */
public record LowStockEvent(List<Item> items) {

    public record Item(String name, int stock, boolean grams) {
        public String stockLabel() {
            return grams ? stock + " g" : stock + (stock == 1 ? " unidad" : " unidades");
        }
    }

    /** Solo avisa cuando el stock cruza el mínimo del producto, así no llega un mail en cada pedido. */
    public static Item crossed(Product product, int before) {
        int minimum = product.getMinimumStock();
        int after = product.getStock();
        if (!Boolean.TRUE.equals(product.getActive()) || before <= minimum || after > minimum) {
            return null;
        }
        return new Item(product.getName(), after, "GRAMS".equals(product.getStockUnit()));
    }
}
