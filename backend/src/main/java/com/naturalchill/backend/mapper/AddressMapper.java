package com.naturalchill.backend.mapper;

import com.naturalchill.backend.dto.AddressRequestDTO;
import com.naturalchill.backend.dto.AddressResponseDTO;
import com.naturalchill.backend.entity.Address;
import org.springframework.stereotype.Component;

@Component
public class AddressMapper {

    public Address toEntity(AddressRequestDTO request) {

        if (request == null) {
            return null;
        }

        return Address.builder()
                .street(request.getStreet())
                .doorNumber(request.getDoorNumber())
                .apartment(request.getApartment())
                .neighborhood(request.getNeighborhood())
                .city(request.getCity())
                .department(request.getDepartment())
                .postalCode(request.getPostalCode())
                .reference(request.getReference())
                .build();
    }

    public AddressResponseDTO toResponseDTO(Address address) {

        if (address == null) {
            return null;
        }

        return AddressResponseDTO.builder()
                .id(address.getId())
                .street(address.getStreet())
                .doorNumber(address.getDoorNumber())
                .apartment(address.getApartment())
                .neighborhood(address.getNeighborhood())
                .city(address.getCity())
                .department(address.getDepartment())
                .postalCode(address.getPostalCode())
                .reference(address.getReference())
                .build();
    }

    public void updateEntity(Address address, AddressRequestDTO request) {

        if (address == null || request == null) {
            return;
        }

        address.setStreet(request.getStreet());
        address.setDoorNumber(request.getDoorNumber());
        address.setApartment(request.getApartment());
        address.setNeighborhood(request.getNeighborhood());
        address.setCity(request.getCity());
        address.setDepartment(request.getDepartment());
        address.setPostalCode(request.getPostalCode());
        address.setReference(request.getReference());
    }
}