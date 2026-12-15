package com.naturalchill.backend.repository;

import com.naturalchill.backend.entity.Product;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Collection;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByActiveTrue();

    List<Product> findByFeaturedTrueAndActiveTrueOrderByNameAsc();

    long countByFeaturedTrue();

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

    /** Bloquea las filas para que dos pedidos simultáneos no vendan el mismo stock. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Product p WHERE p.id IN :ids")
    List<Product> findAllByIdForUpdate(@Param("ids") Collection<Long> ids);
}
