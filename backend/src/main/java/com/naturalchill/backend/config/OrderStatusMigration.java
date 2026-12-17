package com.naturalchill.backend.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * El estado "Entregado" (DELIVERED) se quitó: esos pedidos pasan a "Finalizado" (COMPLETED).
 * Sin esto, el backend no podría leer los pedidos que quedaron en ese estado.
 * No hace nada si ya no quedan. shortcut: se puede borrar cuando producción ya no tenga DELIVERED.
 */
@Component
public class OrderStatusMigration implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(OrderStatusMigration.class);

    private final JdbcTemplate jdbc;

    public OrderStatusMigration(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    @Transactional
    public void run(String... args) {
        // En el historial, si el pedido ya llegó a Finalizado, el paso "Entregado" sobra.
        int history = jdbc.update("""
                DELETE FROM order_status_changes
                WHERE status = 'DELIVERED'
                  AND order_id IN (SELECT order_id FROM order_status_changes WHERE status = 'COMPLETED')""");
        history += jdbc.update("UPDATE order_status_changes SET status = 'COMPLETED' WHERE status = 'DELIVERED'");
        int orders = jdbc.update("UPDATE orders SET status = 'COMPLETED' WHERE status = 'DELIVERED'");
        if (orders + history > 0) {
            log.info("Estado Entregado pasado a Finalizado: {} pedidos, {} pasos del historial.", orders, history);
        }
    }
}
