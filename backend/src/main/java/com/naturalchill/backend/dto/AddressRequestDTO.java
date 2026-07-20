package com.naturalchill.backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AddressRequestDTO {

    @NotBlank(message = "La calle es obligatoria")
    private String street;

    @NotBlank(message = "El número de puerta es obligatorio")
    private String doorNumber;

    private String apartment;

    @NotBlank(message = "El barrio es obligatorio")
    private String neighborhood;

    @NotBlank(message = "La ciudad es obligatoria")
    private String city;

    @NotBlank(message = "El departamento es obligatorio")
    private String department;

    private String postalCode;

    private String reference;
}