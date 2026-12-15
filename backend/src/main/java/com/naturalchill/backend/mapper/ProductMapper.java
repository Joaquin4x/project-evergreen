package com.naturalchill.backend.mapper;

import com.naturalchill.backend.dto.ProductRequestDTO;
import com.naturalchill.backend.dto.ProductResponseDTO;
import com.naturalchill.backend.entity.Category;
import com.naturalchill.backend.entity.Product;
import org.springframework.stereotype.Component;

@Component
public class ProductMapper {

    public Product toEntity(
            ProductRequestDTO request,
            Category category
    ) {
        return Product.builder()
                .name(request.getName())
                .description(request.getDescription())
                .imageUrl(request.getImageUrl())
                .stock(request.getStock())
                .minimumStock(request.getMinimumStock())
                .price(request.getPrice())
                .stockUnit(request.getStockUnit() != null ? request.getStockUnit() : "UNITS")
                .productType(request.getProductType() != null ? request.getProductType() : "NORMAL")
                .active(true)
                .category(category)
                .build();
    }

    public ProductResponseDTO toResponseDTO(Product product) {
        return ProductResponseDTO.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .imageUrl(product.getImageUrl())
                .stock(product.getStock())
                .minimumStock(product.getMinimumStock())
                .active(product.getActive())
                .featured(Boolean.TRUE.equals(product.getFeatured()))
                .price(product.getPrice())
                .categoryId(product.getCategory().getId())
                .categoryName(product.getCategory().getName())
                .productType(product.getProductType())
                .stockUnit(product.getStockUnit())
                .build();
    }

    public void updateEntity(
            Product product,
            ProductRequestDTO request,
            Category category
    ) {
        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setImageUrl(request.getImageUrl());
        product.setStock(request.getStock());
        product.setMinimumStock(request.getMinimumStock());
        product.setPrice(request.getPrice());
        product.setCategory(category);

        // Si no vienen, se conservan los valores actuales.
        if (request.getStockUnit() != null) {
            product.setStockUnit(request.getStockUnit());
        }
        if (request.getProductType() != null) {
            product.setProductType(request.getProductType());
        }
    }
}