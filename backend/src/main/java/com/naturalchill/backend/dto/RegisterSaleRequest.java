package com.naturalchill.backend.dto;

import com.naturalchill.backend.entity.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.util.List;

/** Venta hecha fuera de la web (WhatsApp, en persona) que carga el admin. Los datos del cliente son opcionales. */
public record RegisterSaleRequest(
        @Size(max = 150, message = "El nombre es demasiado largo")
        String customerName,

        @Size(max = 30, message = "El teléfono es demasiado largo")
        String customerPhone,

        @Email(message = "Ingresá un email válido")
        @Size(max = 150, message = "El email es demasiado largo")
        String customerEmail,

        @Size(max = 500, message = "Las notas son demasiado largas")
        String notes,

        @NotNull(message = "Elegí un método de pago")
        PaymentMethod paymentMethod,

        boolean paid,

        /** Rebaja en pesos sobre los precios de la tienda. Null: sin descuento. */
        @DecimalMin(value = "0", message = "El descuento no puede ser negativo")
        @Digits(integer = 8, fraction = 2, message = "El descuento no es válido")
        BigDecimal discount,

        @NotEmpty(message = "La venta no tiene productos")
        @Size(max = 50, message = "La venta tiene demasiadas líneas")
        List<@Valid @NotNull OrderItemRequest> items) {
}
