package com.naturalchill.backend.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateOrderPaymentRequest {

    @NotNull(message = "Indicá si el pedido está pago")
    private Boolean paid;
}
