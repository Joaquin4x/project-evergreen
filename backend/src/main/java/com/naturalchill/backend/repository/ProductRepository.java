package com.naturalchill.backend.repository;

import com.naturalchill.backend.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByActiveTrue();

    List<Product> findByCategoryIdAndActiveTrue(Long categoryId);

    List<Product> findByNameContainingIgnoreCaseAndActiveTrue(String name);

    List<Product> findByStockLessThanEqualAndActiveTrue(Integer stock);

    @Query("""
            SELECT p
            FROM Product p
            WHERE p.active = true
            AND p.stock <= p.minimumStock
            """)
    List<Product> findLowStockProducts();
}