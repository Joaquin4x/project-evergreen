package com.naturalchill.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.naturalchill.backend.entity.Category;
import com.naturalchill.backend.repository.CategoryRepository;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<Category> findAll() {
        return categoryRepository.findAll();
    }

    public Category save(Category category) {
        return categoryRepository.save(category);
    }
}