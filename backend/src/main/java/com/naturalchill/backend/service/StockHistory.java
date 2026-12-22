package com.naturalchill.backend.service;

import com.naturalchill.backend.entity.Product;
import com.naturalchill.backend.entity.StockMovement;
import com.naturalchill.backend.repository.StockMovementRepository;
import com.naturalchill.backend.security.CurrentUser;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

/** Anota cada cambio de stock. Se llama después de cambiarlo, con el stock que tenía antes. */
@Service
public class StockHistory {

    private final StockMovementRepository movements;

    public StockHistory(StockMovementRepository movements) {
        this.movements = movements;
    }

    public void record(Product product, int before, String reason) {
        int change = product.getStock() - before;
        if (change == 0) {
            return;
        }
        movements.save(StockMovement.builder()
                .product(product)
                .change(change)
                .stockAfter(product.getStock())
                .reason(reason)
                .actor(CurrentUser.isAdmin()
                        ? SecurityContextHolder.getContext().getAuthentication().getName()
                        : "Tienda online")
                .createdAt(LocalDateTime.now())
                .build());
    }
}
