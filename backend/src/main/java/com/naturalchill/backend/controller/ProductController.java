package com.naturalchill.backend.controller;

import com.naturalchill.backend.dto.ProductRequestDTO;
import com.naturalchill.backend.dto.ProductResponseDTO;
import com.naturalchill.backend.service.ProductService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "http://localhost:5173")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public List<ProductResponseDTO> findAll() {
        return productService.findAll();
    }

    @GetMapping("/{id}")
    public ProductResponseDTO findById(@PathVariable Long id) {
        return productService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponseDTO create(
            @Valid @RequestBody ProductRequestDTO request) {
        return productService.create(request);
    }

    @PatchMapping("/{id}/stock")
    public ProductResponseDTO updateStock(
            @PathVariable Long id,
            @RequestBody StockUpdateRequest request) {
        return productService.updateStock(id, request.stock(), request.expectedStock());
    }

    @PutMapping("/{id}")
    public ProductResponseDTO update(
            @PathVariable Long id,
            @Valid @RequestBody ProductRequestDTO request) {
        return productService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deactivate(@PathVariable Long id) {
        productService.deactivate(id);
    }

    @PatchMapping("/{id}/activate")
    public ProductResponseDTO activate(@PathVariable Long id) {
        return productService.activate(id);
    }

    @PatchMapping("/{id}/featured")
    public ProductResponseDTO setFeatured(
            @PathVariable Long id,
            @RequestBody FeaturedUpdateRequest request) {
        return productService.setFeatured(id, request.featured());
    }

    @GetMapping("/featured")
    public List<ProductResponseDTO> findFeatured() {
        return productService.findFeatured();
    }

    @GetMapping("/active")
    public List<ProductResponseDTO> findAllActive() {
        return productService.findAllActive();
    }

    @GetMapping("/category/{categoryId}")
    public List<ProductResponseDTO> findByCategory(
            @PathVariable Long categoryId) {
        return productService.findByCategory(categoryId);
    }

    @GetMapping("/search")
    public List<ProductResponseDTO> searchByName(
            @RequestParam String name) {
        return productService.searchByName(name);
    }

    @GetMapping("/low-stock")
    public List<ProductResponseDTO> findLowStockProducts() {
        return productService.findLowStockProducts();
    }

    public record StockUpdateRequest(Integer stock, Integer expectedStock) {
    }

    public record FeaturedUpdateRequest(Boolean featured) {
    }
}