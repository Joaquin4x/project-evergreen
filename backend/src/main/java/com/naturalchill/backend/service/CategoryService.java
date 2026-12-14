package com.naturalchill.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.naturalchill.backend.dto.CategoryDTO;
import com.naturalchill.backend.entity.Category;
import com.naturalchill.backend.repository.CategoryRepository;

public interface CategoryService {

    List<CategoryDTO> findAll();

    CategoryDTO findById(Long id);

    CategoryDTO save(CategoryDTO dto);

    CategoryDTO update(Long id, CategoryDTO dto);

    void delete(Long id);
}