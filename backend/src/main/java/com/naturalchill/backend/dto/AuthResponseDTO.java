package com.naturalchill.backend.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AuthResponseDTO {

    private String token;
    private String tokenType;
    private Long userId;
    private String email;
    private String role;
}