package com.naturalchill.backend.dto;

import java.time.LocalDateTime;
import java.util.List;

public record SavedMixDTO(Long id, String name, LocalDateTime createdAt, List<Component> components) {

    public record Component(Long productId, Integer grams) {
    }
}
