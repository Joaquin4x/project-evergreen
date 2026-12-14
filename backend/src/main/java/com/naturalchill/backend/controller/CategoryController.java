package com.naturalchill.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.naturalchill.backend.dto.CategoryDTO;
import com.naturalchill.backend.service.CategoryService;

import jakarta.validation.Valid;
@RestController
@RequestMapping("/api/categories")
@CrossOrigin(origins = "http://localhost:5173")
public class CategoryController {

    private final CategoryService service;

    public CategoryController(CategoryService service) {
        this.service = service;
    }

    @GetMapping
    public List<CategoryDTO> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public CategoryDTO getById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public CategoryDTO create(@RequestBody @Valid CategoryDTO dto) {
        return service.save(dto);
    }

    @PutMapping("/{id}")
    public CategoryDTO update(@PathVariable Long id,
                              @RequestBody @Valid CategoryDTO dto) {

        return service.update(id, dto);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }

}