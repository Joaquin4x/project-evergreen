package com.naturalchill.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class SavedMixRequest {

    @NotBlank(message = "Ponele un nombre a tu mix")
    @Size(max = 60, message = "El nombre puede tener hasta 60 caracteres")
    private String name;

    @NotEmpty(message = "El mix no tiene ingredientes")
    @Size(max = 20, message = "El mix tiene demasiados ingredientes")
    private List<@Valid @NotNull MixComponentRequest> components;
}
