package com.naturalchill.backend.service;

import com.naturalchill.backend.entity.UploadedImage;
import com.naturalchill.backend.repository.UploadedImageRepository;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class ImageService {

    private final UploadedImageRepository repository;

    public ImageService(UploadedImageRepository repository) {
        this.repository = repository;
    }

    /** Guarda la foto y devuelve la ruta que va en el imageUrl del producto o la categoría. */
    public String save(byte[] data) {
        validate(data);
        UploadedImage image = new UploadedImage();
        image.setData(data);
        return "/api/images/" + repository.save(image).getId();
    }

    public Optional<byte[]> find(Long id) {
        return repository.findById(id).map(UploadedImage::getData);
    }

    /** El panel siempre manda JPEG ya achicado; se mira el contenido y no el Content-Type, que se puede falsear. */
    static void validate(byte[] data) {
        if (data.length > UploadedImage.MAX_BYTES) {
            throw new IllegalArgumentException("La foto es demasiado pesada");
        }
        if (data.length < 4 || data[0] != (byte) 0xFF || data[1] != (byte) 0xD8 || data[2] != (byte) 0xFF) {
            throw new IllegalArgumentException("El archivo no es una foto JPEG");
        }
    }
}
