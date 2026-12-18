package com.naturalchill.backend.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * Foto (JPEG) subida desde el panel. Va en la base porque el disco de Railway se borra en cada deploy.
 * shortcut: las fotos reemplazadas no se borran; con cientos de MB, limpiar las que nadie usa o pasar a un storage externo.
 */
@Entity
@Table(name = "uploaded_images")
@Getter
@Setter
@NoArgsConstructor
public class UploadedImage {

    public static final int MAX_BYTES = 1_000_000;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = MAX_BYTES)
    private byte[] data;
}
