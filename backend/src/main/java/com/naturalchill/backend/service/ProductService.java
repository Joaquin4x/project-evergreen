package com.naturalchill.backend.service;

import com.naturalchill.backend.dto.ProductRequestDTO;
import com.naturalchill.backend.dto.ProductResponseDTO;
import com.naturalchill.backend.entity.Category;
import com.naturalchill.backend.entity.Product;
import com.naturalchill.backend.repository.CategoryRepository;
import com.naturalchill.backend.repository.ProductRepository;
import org.springframework.stereotype.Service;
import com.naturalchill.backend.exception.CategoryNotFoundException;
import com.naturalchill.backend.exception.InvalidProductException;
import com.naturalchill.backend.exception.ProductNotFoundException;
import com.naturalchill.backend.mapper.ProductMapper;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductMapper productMapper;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            ProductMapper productMapper) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.productMapper = productMapper;
    }

    public List<ProductResponseDTO> findAll() {
        return productRepository.findAll()
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    public ProductResponseDTO findById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));

        return toResponseDTO(product);
    }

    public ProductResponseDTO create(ProductRequestDTO request) {

        if (request.getCategoryId() == null) {
            throw new InvalidProductException(
                    "El producto debe tener una categoría");
        }

        Category category = categoryRepository
                .findById(request.getCategoryId())
                .orElseThrow(() -> new CategoryNotFoundException(request.getCategoryId()));

        Product product = Product.builder()
                .name(request.getName())
                .description(request.getDescription())
                .imageUrl(request.getImageUrl())
                .stock(request.getStock())
                .minimumStock(request.getMinimumStock())
                .price(request.getPrice())
                .active(true)
                .category(category)
                .build();

        Product savedProduct = productRepository.save(product);

        return toResponseDTO(savedProduct);
    }

    public ProductResponseDTO updateStock(Long id, Integer stock) {
        System.out.println("ID recibido: " + id);
        System.out.println("Existe producto: " + productRepository.existsById(id));
        System.out.println("Cantidad de productos: " + productRepository.count());
        if (stock == null || stock < 0) {
            throw new InvalidProductException("El stock no puede ser nulo o negativo");
        }

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));

        product.setStock(stock);

        Product updatedProduct = productRepository.save(product);

        return toResponseDTO(updatedProduct);
    }

    private ProductResponseDTO toResponseDTO(Product product) {
        return ProductResponseDTO.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .imageUrl(product.getImageUrl())
                .stock(product.getStock())
                .minimumStock(product.getMinimumStock())
                .active(product.getActive())
                .price(product.getPrice())
                .categoryId(product.getCategory().getId())
                .categoryName(product.getCategory().getName())
                .build();
    }

    public ProductResponseDTO update(
            Long id,
            ProductRequestDTO request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));

        Category category = categoryRepository
                .findById(request.getCategoryId())
                .orElseThrow(() -> new CategoryNotFoundException(request.getCategoryId()));

        productMapper.updateEntity(product, request, category);

        Product updatedProduct = productRepository.save(product);

        return productMapper.toResponseDTO(updatedProduct);
    }

    public void deactivate(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));

        product.setActive(false);

        productRepository.save(product);
    }

    public ProductResponseDTO activate(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));

        product.setActive(true);

        Product updatedProduct = productRepository.save(product);

        return productMapper.toResponseDTO(updatedProduct);
    }

    public List<ProductResponseDTO> findAllActive() {
        return productRepository.findByActiveTrue()
                .stream()
                .map(productMapper::toResponseDTO)
                .toList();
    }

    public List<ProductResponseDTO> findByCategory(Long categoryId) {

        if (!categoryRepository.existsById(categoryId)) {
            throw new CategoryNotFoundException(categoryId);
        }

        return productRepository
                .findByCategoryIdAndActiveTrue(categoryId)
                .stream()
                .map(productMapper::toResponseDTO)
                .toList();
    }

    public List<ProductResponseDTO> searchByName(String name) {

        if (name == null || name.isBlank()) {
            throw new InvalidProductException(
                    "El nombre de búsqueda es obligatorio");
        }

        return productRepository
                .findByNameContainingIgnoreCaseAndActiveTrue(name.trim())
                .stream()
                .map(productMapper::toResponseDTO)
                .toList();
    }

    public List<ProductResponseDTO> findLowStockProducts() {
        return productRepository.findLowStockProducts()
                .stream()
                .map(productMapper::toResponseDTO)
                .toList();
    }
}