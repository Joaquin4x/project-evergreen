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

        return dto;
    }

    public Category toEntity(CategoryDTO dto){

        Category category = new Category();

        category.setId(dto.getId());
        category.setName(dto.getName());

        return category;
    }
}