package com.naturalchill.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CategoryDTO {

    private Long id;

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 255, message = "El nombre no puede superar los 255 caracteres")
    private String name;

    /** Frase para la home. Opcional. */
    @Size(max = 160, message = "La frase no puede superar los 160 caracteres")
    private String description;

    /** Foto para la home. Opcional. */
    @Size(max = 255, message = "La imagen no puede superar los 255 caracteres")
    private String imageUrl;

    /** Mostrar en la home. Opcional: si no viene, no se muestra (al crear) o se conserva (al editar). */
    private Boolean showOnHome;
}
