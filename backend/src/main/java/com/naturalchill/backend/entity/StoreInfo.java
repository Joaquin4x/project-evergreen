package com.naturalchill.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * Datos de contacto y de cobro que se editan desde el panel: una sola fila.
 * Los valores iniciales rigen hasta que se guarden otros.
 */
@Entity
@Table(name = "store_info")
@Getter
@Setter
public class StoreInfo {

    public static final Long ID = 1L;

    @Id
    @JsonIgnore
    private Long id = ID;

    /** Como lo lee el cliente. */
    @NotNull(message = "Falta el WhatsApp")
    @Pattern(regexp = "09\\d ?\\d{3} ?\\d{3}", message = "Escribí el WhatsApp como 095 826 290")
    @Column(nullable = false, length = 20)
    private String whatsapp = "095 826 290";

    @NotBlank(message = "Falta el email")
    @Email(message = "Ingresá un email válido")
    @Size(max = 150, message = "El email es demasiado largo")
    @Column(nullable = false, length = 150)
    private String email = "naturalchilluy@gmail.com";

    /** Usuario, sin @. */
    @NotNull(message = "Falta el Instagram")
    @Pattern(regexp = "[A-Za-z0-9._]{1,30}", message = "Escribí solo el usuario de Instagram, sin @ ni link")
    @Column(nullable = false, length = 30)
    private String instagram = "naturalchilluy";

    /** Se lee después de "Transferí a": en el checkout, la página del pedido y el mail. */
    @NotBlank(message = "Falta la cuenta para transferencias")
    @Size(max = 250, message = "Los datos de la cuenta son demasiado largos")
    @Column(nullable = false, length = 250)
    private String transferAccount = "Banco Itaú, caja de ahorro en pesos N° 5156915";

    /** Rebaja en los pedidos de la tienda pagados por transferencia. 0 = sin descuento. */
    @NotNull(message = "Falta el descuento por transferencia")
    @Min(value = 0, message = "El descuento no puede ser negativo")
    @Max(value = 50, message = "El descuento no puede pasar del 50%")
    @Column(nullable = false, columnDefinition = "integer default 10")
    private Integer transferDiscountPercent = 10;

    /** Lo que se queda Mercado Pago de cada cobro, en %. Solo lo usa el Dashboard para la ganancia. */
    @NotNull(message = "Falta la comisión de Mercado Pago")
    @DecimalMin(value = "0", message = "La comisión no puede ser negativa")
    @DecimalMax(value = "30", message = "La comisión no puede pasar del 30%")
    @Digits(integer = 2, fraction = 2, message = "Escribí la comisión con hasta 2 decimales")
    @Column(nullable = false, precision = 4, scale = 2, columnDefinition = "decimal(4,2) default 14")
    private BigDecimal mercadoPagoFeePercent = new BigDecimal("14");

    public String getWhatsappUrl() {
        return "https://wa.me/598" + whatsapp.replace(" ", "").substring(1);
    }
}
