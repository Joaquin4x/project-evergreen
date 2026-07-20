package com.naturalchill.backend.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AddressResponseDTO {

    private Long id;
    private String street;
    private String doorNumber;
    private String apartment;
    private String neighborhood;
    private String city;
    private String department;
    private String postalCode;
    private String reference;
}