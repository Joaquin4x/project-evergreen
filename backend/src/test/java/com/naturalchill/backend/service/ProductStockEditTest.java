package com.naturalchill.backend.service;

import com.naturalchill.backend.dto.ProductRequestDTO;
import com.naturalchill.backend.entity.Category;
import com.naturalchill.backend.entity.Product;
import com.naturalchill.backend.exception.InvalidProductException;
import com.naturalchill.backend.mapper.ProductMapper;
import com.naturalchill.backend.repository.CategoryRepository;
import com.naturalchill.backend.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/** El admin abrió el producto con 5000 g y mientras editaba se vendieron 1000 g. */
class ProductStockEditTest {

    private final ProductRepository products = mock(ProductRepository.class);
    private final CategoryRepository categories = mock(CategoryRepository.class);
    private final ProductService service = new ProductService(products, categories, new ProductMapper(), mock(StockHistory.class));
    private final Product almonds = new Product();

    @BeforeEach
    void setUp() {
        Category category = new Category();
        category.setId(1L);
        almonds.setId(1L);
        almonds.setCategory(category);
        almonds.setStockUnit("GRAMS");
        almonds.setStock(4000);
        when(products.findAllByIdForUpdate(any())).thenReturn(List.of(almonds));
        when(products.save(any())).thenAnswer(call -> call.getArgument(0));
        when(categories.findById(1L)).thenReturn(Optional.of(category));
    }

    private static ProductRequestDTO newPrice() {
        ProductRequestDTO request = new ProductRequestDTO();
        request.setName("Almendras");
        request.setPrice(new BigDecimal("120"));
        request.setMinimumStock(0);
        request.setCategoryId(1L);
        return request;
    }

    @Test
    void changingThePriceKeepsTheCurrentStock() {
        service.update(1L, newPrice());
        assertEquals(4000, almonds.getStock());
        assertEquals(new BigDecimal("120"), almonds.getPrice());
    }

    @Test
    void doesNotOverwriteASaleMadeWhileEditing() {
        ProductRequestDTO request = newPrice();
        request.setStock(6000);
        request.setExpectedStock(5000);
        assertThrows(InvalidProductException.class, () -> service.update(1L, request));
        assertThrows(InvalidProductException.class, () -> service.updateStock(1L, 6000, 5000));
        assertEquals(4000, almonds.getStock());

        service.updateStock(1L, 6000, 4000);
        assertEquals(6000, almonds.getStock());
    }

    @Test
    void newProductsNeedStock() {
        assertThrows(InvalidProductException.class, () -> service.create(newPrice()));
    }
}
