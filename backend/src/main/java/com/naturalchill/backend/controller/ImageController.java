package com.naturalchill.backend.controller;

import com.naturalchill.backend.service.ImageService;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.util.Map;

@RestController
@RequestMapping("/api/images")
public class ImageController {

    private final ImageService imageService;

    public ImageController(ImageService imageService) {
        this.imageService = imageService;
    }

    @PostMapping
    public Map<String, String> upload(@RequestBody byte[] data) {
        return Map.of("imageUrl", imageService.save(data));
    }

    /** Una foto nunca cambia (al reemplazarla se crea otra), así que el navegador la puede guardar. */
    @GetMapping("/{id}")
    public ResponseEntity<byte[]> get(@PathVariable Long id) {
        return imageService.find(id)
                .map(data -> ResponseEntity.ok()
                        .contentType(MediaType.IMAGE_JPEG)
                        .cacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable())
                        .body(data))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
