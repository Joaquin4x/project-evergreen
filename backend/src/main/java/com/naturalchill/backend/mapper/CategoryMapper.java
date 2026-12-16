package com.naturalchill.backend.mapper;

import org.springframework.stereotype.Component;

import com.naturalchill.backend.dto.CategoryDTO;
import com.naturalchill.backend.entity.Category;

@Component
public class CategoryMapper {

    public CategoryDTO toDTO(Category category){

        CategoryDTO dto = new CategoryDTO();

        dto.setId(category.getId());
        dto.setName(category.getName());
        dto.setDescription(category.getDescription());
        dto.setImageUrl(category.getImageUrl());
        dto.setShowOnHome(Boolean.TRUE.equals(category.getShowOnHome()));

        return dto;
    }

    public Category toEntity(CategoryDTO dto){

        Category category = new Category();

        category.setName(dto.getName().trim());
        category.setShowOnHome(Boolean.TRUE.equals(dto.getShowOnHome()));
        applyHomeFields(category, dto);

        return category;
    }

    public void updateEntity(Category category, CategoryDTO dto) {
        category.setName(dto.getName().trim());
        if (dto.getShowOnHome() != null) {
            category.setShowOnHome(dto.getShowOnHome());
        }
        applyHomeFields(category, dto);
    }

    private void applyHomeFields(Category category, CategoryDTO dto) {
        category.setDescription(blankToNull(dto.getDescription()));
        category.setImageUrl(blankToNull(dto.getImageUrl()));
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
