package com.naturalchill.backend.mapper;

import com.naturalchill.backend.dto.ProductPackDTO;
import com.naturalchill.backend.entity.ProductPack;
import java.util.Comparator;
import java.util.List;

import com.naturalchill.backend.dto.ProductRequestDTO;
import com.naturalchill.backend.dto.ProductResponseDTO;
import com.naturalchill.backend.entity.Category;
import com.naturalchill.backend.entity.Product;
import com.naturalchill.backend.security.CurrentUser;
import org.springframework.stereotype.Component;

@Component
public class ProductMapper {

    public Product toEntity(
            ProductRequestDTO request,
            Category category
    ) {
        Product product = Product.builder()
                .name(request.getName())
                .description(request.getDescription())
                .imageUrl(request.getImageUrl())
                .stock(request.getStock())
                .minimumStock(request.getMinimumStock())
                .price(request.getPrice())
                .cost(request.getCost())
                .mixIngredient(Boolean.TRUE.equals(request.getMixIngredient()))
                .mixRole(request.getMixRole())
                .saltChoice(Boolean.TRUE.equals(request.getSaltChoice()))
                .stockUnit(request.getStockUnit() != null ? request.getStockUnit() : "UNITS")
                .productType(request.getProductType() != null ? request.getProductType() : "NORMAL")
                .active(true)
                .category(category)
                .build();
        replacePacks(product, request.getPacks());
        return product;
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
                .cost(CurrentUser.isAdmin() ? product.getCost() : null)
                .packs(product.getPacks().stream()
                        .map(pack -> new ProductPackDTO(pack.getGrams(), pack.getPrice(),
                                CurrentUser.isAdmin() ? pack.getPackagingCost() : null))
                        .toList())
                .mixIngredient(Boolean.TRUE.equals(product.getMixIngredient()))
                .mixRole(product.mixRoleOrDefault())
                .saltChoice(Boolean.TRUE.equals(product.getSaltChoice()))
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
        if (request.getStock() != null) {
            product.setStock(request.getStock());
        }
        product.setMinimumStock(request.getMinimumStock());
        product.setPrice(request.getPrice());
        if (request.getCost() != null) {
            product.setCost(request.getCost());
        }
        if (request.getMixIngredient() != null) {
            product.setMixIngredient(request.getMixIngredient());
        }
        if (request.getSaltChoice() != null) {
            product.setSaltChoice(request.getSaltChoice());
        }
        if (request.getMixRole() != null) {
            product.setMixRole(request.getMixRole());
        }
        product.setCategory(category);

        // Si no vienen, se conservan los valores actuales.
        if (request.getStockUnit() != null) {
            product.setStockUnit(request.getStockUnit());
        }
        if (request.getProductType() != null) {
            product.setProductType(request.getProductType());
        }
        replacePacks(product, request.getPacks());
    }

    /**
     * Deja en el producto exactamente los paquetes pedidos. Actualiza el precio de los
     * pesos que ya existían en lugar de borrarlos y crearlos de nuevo.
     */
    private void replacePacks(Product product, List<ProductPackDTO> requested) {
        List<ProductPackDTO> wanted = requested == null ? List.of() : requested;

        product.getPacks().removeIf(pack -> wanted.stream()
                .noneMatch(w -> w.getGrams().equals(pack.getGrams())));

        for (ProductPackDTO w : wanted) {
            product.getPacks().stream()
                    .filter(pack -> pack.getGrams().equals(w.getGrams()))
                    .findFirst()
                    .ifPresentOrElse(
                            pack -> {
                                pack.setPrice(w.getPrice());
                                if (w.getPackagingCost() != null) {
                                    pack.setPackagingCost(w.getPackagingCost());
                                }
                            },
                            () -> product.getPacks().add(ProductPack.builder()
                                    .product(product)
                                    .grams(w.getGrams())
                                    .price(w.getPrice())
                                    .packagingCost(w.getPackagingCost())
                                    .build()));
        }

        product.getPacks().sort(Comparator.comparing(ProductPack::getGrams));
    }
}