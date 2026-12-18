package com.naturalchill.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.ColumnDefault;

import java.math.BigDecimal;

/**
 * Costos de envío que se editan desde el panel: una sola fila. El precio lo fija el backend,
 * nunca el cliente. Los valores iniciales rigen hasta que se guarden otros.
 */
@Entity
@Table(name = "shipping_rates")
@Getter
@Setter
public class ShippingRates {

    public static final Long ID = 1L;

    @Id
    @JsonIgnore
    private Long id = ID;

    @NotNull(message = "Falta el costo a Montevideo")
    @PositiveOrZero(message = "El costo a Montevideo no puede ser negativo")
    @Digits(integer = 6, fraction = 0, message = "El costo a Montevideo tiene que ser en pesos enteros")
    @Column(nullable = false)
    private BigDecimal montevideo = new BigDecimal("170");

    @NotNull(message = "Falta el costo a Canelones")
    @PositiveOrZero(message = "El costo a Canelones no puede ser negativo")
    @Digits(integer = 6, fraction = 0, message = "El costo a Canelones tiene que ser en pesos enteros")
    @Column(nullable = false)
    private BigDecimal canelones = new BigDecimal("220");

    @NotNull(message = "Falta el costo al interior")
    @PositiveOrZero(message = "El costo al interior no puede ser negativo")
    @Digits(integer = 6, fraction = 0, message = "El costo al interior tiene que ser en pesos enteros")
    @Column(nullable = false)
    private BigDecimal interior = new BigDecimal("235");

    /** Subtotal (productos) desde el que el envío es gratis. */
    @NotNull(message = "Falta el monto para el envío gratis")
    @Positive(message = "El monto para el envío gratis tiene que ser mayor que 0")
    @Digits(integer = 6, fraction = 0, message = "El monto para el envío gratis tiene que ser en pesos enteros")
    @Column(nullable = false)
    private BigDecimal freeFrom = new BigDecimal("2500");

    // Tiempos de entrega que lee el cliente. El default de la base completa la fila que ya estaba guardada.
    @NotBlank(message = "Falta el tiempo de entrega a Montevideo")
    @Size(max = 60, message = "El tiempo de entrega a Montevideo es demasiado largo")
    @ColumnDefault("'De 1 a 2 días hábiles'")
    @Column(nullable = false, length = 60)
    private String montevideoTime = "De 1 a 2 días hábiles";

    @NotBlank(message = "Falta el tiempo de entrega a Canelones")
    @Size(max = 60, message = "El tiempo de entrega a Canelones es demasiado largo")
    @ColumnDefault("'De 1 a 3 días hábiles'")
    @Column(nullable = false, length = 60)
    private String canelonesTime = "De 1 a 3 días hábiles";

    @NotBlank(message = "Falta el tiempo de entrega al interior")
    @Size(max = 60, message = "El tiempo de entrega al interior es demasiado largo")
    @ColumnDefault("'De 2 a 5 días hábiles'")
    @Column(nullable = false, length = 60)
    private String interiorTime = "De 2 a 5 días hábiles";

    /** Costo para un pedido con ese subtotal. */
    public BigDecimal costFor(ShippingMethod method, BigDecimal subtotal) {
        if (subtotal.compareTo(freeFrom) >= 0) {
            return BigDecimal.ZERO;
        }
        return switch (method) {
            case MONTEVIDEO -> montevideo;
            case CANELONES -> canelones;
            case INTERIOR -> interior;
            case PICKUP -> BigDecimal.ZERO;
        };
    }
}
