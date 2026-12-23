package com.naturalchill.backend.dto;

import com.naturalchill.backend.entity.PaymentMethod;
import com.naturalchill.backend.entity.ShippingMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
public class CreateOrderRequest {

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 150, message = "El nombre es demasiado largo")
    private String customerName;

    @NotBlank(message = "El teléfono es obligatorio")
    @Size(min = 8, max = 30, message = "Ingresá un teléfono válido")
    private String customerPhone;

    @NotBlank(message = "El email es obligatorio")
    @Email(message = "Ingresá un email válido")
    @Size(max = 150, message = "El email es demasiado largo")
    private String customerEmail;

    /** Obligatoria salvo retiro en local (se valida en el servicio). */
    @Size(max = 250, message = "La dirección es demasiado larga")
    private String shippingAddress;

    @Size(max = 100, message = "La ciudad es demasiado larga")
    private String shippingCity;

    @Size(max = 500, message = "Las notas son demasiado largas")
    private String notes;

    @NotNull(message = "Elegí un método de envío")
    private ShippingMethod shippingMethod;

    /** El envío que vio el cliente: no fija el precio, solo evita cobrarle otro si cambió mientras compraba. */
    private BigDecimal shippingCost;

    /** El total que vio el cliente: si ya no coincide, no se crea el pedido. */
    private BigDecimal expectedTotal;

    /** Igual en cada reintento de la misma compra. */
    @Size(max = 36, message = "La solicitud no es válida")
    private String requestId;

    @NotNull(message = "Elegí un método de pago")
    private PaymentMethod paymentMethod;

    /** Opcional. */
    @Size(max = 40, message = "Ese cupón no existe o ya no está disponible.")
    private String couponCode;

    @NotEmpty(message = "El pedido no tiene productos")
    @Size(max = 50, message = "El pedido tiene demasiadas líneas")
    private List<@Valid @NotNull OrderItemRequest> items;
}
