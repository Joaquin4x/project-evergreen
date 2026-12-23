package com.naturalchill.backend.service;

import org.springframework.data.domain.Sort;
import com.naturalchill.backend.dto.ProductRequestDTO;
import com.naturalchill.backend.dto.ProductResponseDTO;
import com.naturalchill.backend.entity.Category;
import com.naturalchill.backend.entity.Product;
import com.naturalchill.backend.repository.CategoryRepository;
import com.naturalchill.backend.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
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
    private final StockHistory stockHistory;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            ProductMapper productMapper,
            StockHistory stockHistory) {
        this.stockHistory = stockHistory;
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.productMapper = productMapper;
    }

    public List<ProductResponseDTO> findAll() {
        return productRepository.findAll(Sort.by("id"))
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

        if (request.getStock() == null) {
            throw new InvalidProductException("El stock es obligatorio");
        }

        rejectDuplicatePacks(request);
        Product product = productMapper.toEntity(request, category);
        validatePacks(product);

        Product savedProduct = productRepository.save(product);
        stockHistory.record(savedProduct, 0, "Stock inicial");

        return toResponseDTO(savedProduct);
    }

    @Transactional
    public ProductResponseDTO updateStock(Long id, Integer stock, Integer expectedStock) {
        if (stock == null || stock < 0) {
            throw new InvalidProductException("El stock no puede ser nulo o negativo");
        }

        Product product = findForUpdate(id);
        rejectStaleStock(product, stock, expectedStock);

        int before = product.getStock();
        product.setStock(stock);

        Product updatedProduct = productRepository.save(product);
        stockHistory.record(updatedProduct, before, "Ajuste manual");

        return toResponseDTO(updatedProduct);
    }

    /** Bloquea el producto, igual que los pedidos, para no pisar una venta simultánea. */
    private Product findForUpdate(Long id) {
        return productRepository.findAllByIdForUpdate(List.of(id)).stream().findFirst()
                .orElseThrow(() -> new ProductNotFoundException(id));
    }

    private static void rejectStaleStock(Product product, Integer stock, Integer expectedStock) {
        if (stock != null && expectedStock != null && !expectedStock.equals(product.getStock())) {
            throw new InvalidProductException("El stock cambió mientras editabas: ahora hay " + product.getStock()
                    + ("GRAMS".equals(product.getStockUnit()) ? " g" : "") + ". Revisá el número y volvé a guardar.");
        }
    }

    /** Paquetes: solo para productos con stock en gramos, y sin repetir el mismo peso. */
    private void validatePacks(Product product) {
        if (!product.getPacks().isEmpty() && !"GRAMS".equals(product.getStockUnit())) {
            throw new InvalidProductException(
                    "Los paquetes son solo para productos con stock en gramos");
        }
        long distinct = product.getPacks().stream().map(p -> p.getGrams()).distinct().count();
        if (distinct != product.getPacks().size()) {
            throw new InvalidProductException("Hay dos paquetes con el mismo peso");
        }
    }

    private void rejectDuplicatePacks(ProductRequestDTO request) {
        if (request.getPacks() == null) return;
        long distinct = request.getPacks().stream().map(p -> p.getGrams()).distinct().count();
        if (distinct != request.getPacks().size()) {
            throw new InvalidProductException("Hay dos paquetes con el mismo peso");
        }
    }

    private ProductResponseDTO toResponseDTO(Product product) {
        return productMapper.toResponseDTO(product);
    }

    @Transactional
    public ProductResponseDTO update(
            Long id,
            ProductRequestDTO request) {
        Product product = findForUpdate(id);
        rejectStaleStock(product, request.getStock(), request.getExpectedStock());

        Category category = categoryRepository
                .findById(request.getCategoryId())
                .orElseThrow(() -> new CategoryNotFoundException(request.getCategoryId()));

        rejectDuplicatePacks(request);
        int before = product.getStock();
        productMapper.updateEntity(product, request, category);
        validatePacks(product);

        Product updatedProduct = productRepository.save(product);
        stockHistory.record(updatedProduct, before, "Editado desde el producto");

        return productMapper.toResponseDTO(updatedProduct);
    }

    public void deactivate(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));

        product.setActive(false);
        // Un producto oculto no puede ocupar un lugar de destacado.
        product.setFeatured(false);

        productRepository.save(product);
    }

    public ProductResponseDTO activate(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));

        product.setActive(true);

        Product updatedProduct = productRepository.save(product);

        return productMapper.toResponseDTO(updatedProduct);
    }

    /** Cuántos productos se pueden destacar a la vez (una fila en la home). */
    public static final int MAX_FEATURED = 4;

    public ProductResponseDTO setFeatured(Long id, Boolean featured) {
        if (featured == null) {
            throw new InvalidProductException("Indicá si el producto es destacado");
        }

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));

        if (featured && !Boolean.TRUE.equals(product.getFeatured())) {
            if (!Boolean.TRUE.equals(product.getActive())) {
                throw new InvalidProductException(
                        "Activá el producto antes de destacarlo");
            }
            if (productRepository.countByFeaturedTrue() >= MAX_FEATURED) {
                throw new InvalidProductException(
                        "Ya hay " + MAX_FEATURED + " productos destacados. Quitá uno para destacar otro");
            }
        }

        product.setFeatured(featured);

        return productMapper.toResponseDTO(productRepository.save(product));
    }

    /** Destacados visibles en la tienda (activos). */
    public List<ProductResponseDTO> findFeatured() {
        return productRepository.findByFeaturedTrueAndActiveTrueOrderByNameAsc()
                .stream()
                .map(productMapper::toResponseDTO)
                .toList();
    }

    public List<ProductResponseDTO> findAllActive() {
        return productRepository.findByActiveTrueOrderByIdAsc()
                .stream()
                .map(productMapper::toResponseDTO)
                .toList();
    }

    public List<ProductResponseDTO> findByCategory(Long categoryId) {

        if (!categoryRepository.existsById(categoryId)) {
            throw new CategoryNotFoundException(categoryId);
        }

        return productRepository
                .findByCategoryIdAndActiveTrueOrderByIdAsc(categoryId)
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
                .findByNameContainingIgnoreCaseAndActiveTrueOrderByIdAsc(name.trim())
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