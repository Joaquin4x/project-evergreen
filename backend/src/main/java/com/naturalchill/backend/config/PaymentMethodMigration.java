package com.naturalchill.backend.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Hibernate crea la tabla con un CHECK que solo admite las formas de pago de ese momento, y no lo
 * actualiza después. Sin esto, la base rechazaría las ventas en efectivo (CASH).
 * No hace nada si ese CHECK no existe. shortcut: se puede borrar cuando ya corrió en producción.
 */
@Component
public class PaymentMethodMigration implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(PaymentMethodMigration.class);

    private final JdbcTemplate jdbc;

    public PaymentMethodMigration(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    @Transactional
    public void run(String... args) {
        for (String name : jdbc.queryForList("""
                SELECT constraint_name FROM information_schema.check_constraints
                WHERE check_clause LIKE '%BANK_TRANSFER%' AND check_clause NOT LIKE '%CASH%'""", String.class)) {
            jdbc.execute("ALTER TABLE orders DROP CONSTRAINT \"" + name + "\"");
            log.info("Restricción {} quitada: ahora se admite el pago en efectivo.", name);
        }
    }
}
