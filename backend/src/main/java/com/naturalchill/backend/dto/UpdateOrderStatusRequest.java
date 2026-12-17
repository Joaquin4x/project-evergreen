package com.naturalchill.backend.dto;

import com.naturalchill.backend.entity.OrderStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateOrderStatusRequest {

    @NotNull(message = "El estado es obligatorio")
    private OrderStatus status;

    @Size(max = 500, message = "La nota es demasiado larga")
    private String note;

    /** Al cancelar un pedido pagado con Mercado Pago: devolver el pago. */
    private boolean refund;
}
