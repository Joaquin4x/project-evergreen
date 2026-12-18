package com.naturalchill.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.DynamicUpdate;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;

/** Cupón de descuento sobre los productos (nunca sobre el envío). */
@Entity
@Table(name = "coupons", uniqueConstraints = @UniqueConstraint(name = "uk_coupons_code", columnNames = "code"))
// Editar un cupón no pisa los usos que un pedido sume al mismo tiempo.
@DynamicUpdate
@Getter
@Setter
@NoArgsConstructor
public class Coupon {

    /** Con 90 % como máximo, el total de un pedido nunca llega a 0 (Mercado Pago no cobra $0). */
    public static final int MAX_PERCENT = 90;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** En mayúsculas. */
    @Column(nullable = false, length = 30)
    private String code;

    /** true: amount es un porcentaje. false: amount son pesos. */
    @Column(nullable = false)
    private boolean percentage;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;

    /** Compra mínima en productos. Null: sin mínimo. */
    @Column(precision = 10, scale = 2)
    private BigDecimal minimumSubtotal;

    /** Último día en que sirve. Null: no vence. */
    private LocalDate expiresOn;

    /** Cuántos pedidos lo pueden usar en total. Null: sin límite. */
    private Integer maxUses;

    /** Cupón personal de bienvenida: solo para este email (en minúsculas) y su primera compra. Null: para cualquiera. */
    @Column(length = 150)
    private String email;

    @Column(nullable = false)
    private int uses;

    @Column(nullable = false)
    private boolean active = true;

    /** Descuento en pesos enteros para una compra, o IllegalArgumentException con el motivo si no se puede usar. */
    public BigDecimal discountFor(BigDecimal subtotal, LocalDate today) {
        if (!active) {
            throw new IllegalArgumentException("Ese cupón no existe o ya no está disponible.");
        }
        if (expiresOn != null && today.isAfter(expiresOn)) {
            throw new IllegalArgumentException("Ese cupón ya venció.");
        }
        if (maxUses != null && uses >= maxUses) {
            throw new IllegalArgumentException("Ese cupón ya se usó todas las veces disponibles.");
        }
        if (minimumSubtotal != null && subtotal.compareTo(minimumSubtotal) < 0) {
            throw new IllegalArgumentException("Ese cupón es para compras desde " + pesos(minimumSubtotal) + " en productos.");
        }
        if (percentage) {
            return subtotal.multiply(amount).divide(BigDecimal.valueOf(100), 0, RoundingMode.DOWN);
        }
        if (amount.compareTo(subtotal) >= 0) {
            throw new IllegalArgumentException("Ese cupón es para compras de más de " + pesos(amount) + " en productos.");
        }
        return amount;
    }

    private static String pesos(BigDecimal value) {
        return "$" + value.stripTrailingZeros().toPlainString();
    }
}
