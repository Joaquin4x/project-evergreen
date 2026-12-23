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

    List<Product> findByActiveTrueOrderByIdAsc();

    List<Product> findByFeaturedTrueAndActiveTrueOrderByNameAsc();

    long countByFeaturedTrue();

    List<Product> findByCategoryIdAndActiveTrueOrderByIdAsc(Long categoryId);

    List<Product> findByNameContainingIgnoreCaseAndActiveTrueOrderByIdAsc(String name);

    List<Product> findByStockLessThanEqualAndActiveTrueOrderByIdAsc(Integer stock);

    @Query("""
            SELECT p
            FROM Product p
            WHERE p.active = true
            AND p.stock <= p.minimumStock
            ORDER BY p.id
            """)
    List<Product> findLowStockProducts();

    /** Bloquea las filas, siempre en el mismo orden, para que dos operaciones simultáneas no usen el mismo stock. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Product p WHERE p.id IN :ids ORDER BY p.id")
    List<Product> findAllByIdForUpdate(@Param("ids") Collection<Long> ids);
}
