package com.naturalchill.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.naturalchill.backend.dto.CategoryDTO;
import com.naturalchill.backend.entity.Category;
import com.naturalchill.backend.mapper.CategoryMapper;
import com.naturalchill.backend.repository.CategoryRepository;

@Service
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository repository;
    private final CategoryMapper mapper;

    public CategoryServiceImpl(CategoryRepository repository,
                               CategoryMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    @Override
    public List<CategoryDTO> findAll() {

        return repository.findAll()
                .stream()
                .map(mapper::toDTO)
                .toList();
    }

    @Override
    public CategoryDTO findById(Long id) {

        Category category = repository.findById(id)
                .orElseThrow();

        return mapper.toDTO(category);
    }

    @Override
    public CategoryDTO save(CategoryDTO dto) {

        Category category = mapper.toEntity(dto);

        return mapper.toDTO(repository.save(category));
    }

    @Override
    public CategoryDTO update(Long id, CategoryDTO dto) {

        Category category = repository.findById(id)
                .orElseThrow();

        category.setName(dto.getName());

        return mapper.toDTO(repository.save(category));
    }

    @Override
    public void delete(Long id) {

        repository.deleteById(id);
    }

}
