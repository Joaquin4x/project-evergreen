package com.naturalchill.backend.service;

import org.springframework.data.domain.Sort;
import java.util.List;

import org.springframework.stereotype.Service;

import com.naturalchill.backend.dto.CategoryDTO;
import com.naturalchill.backend.entity.Category;
import com.naturalchill.backend.exception.CategoryNotFoundException;
import com.naturalchill.backend.mapper.CategoryMapper;
import com.naturalchill.backend.repository.CategoryRepository;

@Service
public class CategoryServiceImpl implements CategoryService {

    /** Cuántas categorías entran en la sección de la home. */
    public static final int MAX_ON_HOME = 3;

    private final CategoryRepository repository;
    private final CategoryMapper mapper;

    public CategoryServiceImpl(CategoryRepository repository,
                               CategoryMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    @Override
    public List<CategoryDTO> findAll() {

        return repository.findAll(Sort.by("id"))
                .stream()
                .map(mapper::toDTO)
                .toList();
    }

    @Override
    public CategoryDTO findById(Long id) {

        Category category = repository.findById(id)
                .orElseThrow(() -> new CategoryNotFoundException(id));

        return mapper.toDTO(category);
    }

    @Override
    public CategoryDTO save(CategoryDTO dto) {

        if (Boolean.TRUE.equals(dto.getShowOnHome())
                && repository.countByShowOnHomeTrue() >= MAX_ON_HOME) {
            throw homeLimitReached();
        }

        Category category = mapper.toEntity(dto);

        return mapper.toDTO(repository.save(category));
    }

    @Override
    public CategoryDTO update(Long id, CategoryDTO dto) {

        Category category = repository.findById(id)
                .orElseThrow(() -> new CategoryNotFoundException(id));

        if (Boolean.TRUE.equals(dto.getShowOnHome())
                && repository.countByShowOnHomeTrueAndIdNot(id) >= MAX_ON_HOME) {
            throw homeLimitReached();
        }

        mapper.updateEntity(category, dto);

        return mapper.toDTO(repository.save(category));
    }

    @Override
    public void delete(Long id) {

        repository.deleteById(id);
    }

    private static IllegalArgumentException homeLimitReached() {
        return new IllegalArgumentException(
                "La home muestra hasta " + MAX_ON_HOME
                        + " categorías. Sacá una de la home para agregar otra");
    }
}
