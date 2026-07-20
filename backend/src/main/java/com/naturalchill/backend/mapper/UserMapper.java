package com.naturalchill.backend.mapper;

import com.naturalchill.backend.dto.AddressRequestDTO;
import com.naturalchill.backend.dto.AddressResponseDTO;
import com.naturalchill.backend.dto.UserRequestDTO;
import com.naturalchill.backend.dto.UserResponseDTO;
import com.naturalchill.backend.entity.Address;
import com.naturalchill.backend.entity.User;
import com.naturalchill.backend.entity.UserRole;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    private final AddressMapper addressMapper;

    public UserMapper(AddressMapper addressMapper) {
        this.addressMapper = addressMapper;
    }

    public User toEntity(UserRequestDTO request) {
        return User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail().trim().toLowerCase())
                .password(request.getPassword())
                .role(
                        request.getRole() != null
                                ? request.getRole()
                                : UserRole.CUSTOMER)
                .active(true)
                .address(addressMapper.toEntity(request.getAddress()))
                .build();
    }

    public UserResponseDTO toResponseDTO(User user) {
        return UserResponseDTO.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .role(user.getRole())
                .active(user.getActive())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .address(addressMapper.toResponseDTO(user.getAddress()))
                .build();
    }

    public void updateEntity(User user, UserRequestDTO request) {
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail().trim().toLowerCase());

        if (request.getPassword() != null &&
                !request.getPassword().isBlank()) {
            user.setPassword(request.getPassword());
        }

        if (request.getRole() != null) {
            user.setRole(request.getRole());
        }

        if (request.getAddress() != null) {

            if (user.getAddress() == null) {
                user.setAddress(
                        addressMapper.toEntity(request.getAddress()));
            } else {
                addressMapper.updateEntity(
                        user.getAddress(),
                        request.getAddress());
            }
        }
    }

 

}