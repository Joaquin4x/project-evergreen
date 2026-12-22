package com.naturalchill.backend.controller;

import com.naturalchill.backend.repository.StockMovementRepository;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

/** Solo admin (protegido en SecurityConfig). */
@RestController
@RequestMapping("/api/stock-movements")
public class StockMovementController {

    public record Movement(LocalDateTime createdAt, int change, int stockAfter, String reason, String actor) {
    }

    private final StockMovementRepository movements;

    public StockMovementController(StockMovementRepository movements) {
        this.movements = movements;
    }

    /** Los últimos 200 movimientos del producto, del más nuevo al más viejo. */
    @GetMapping
    public List<Movement> byProduct(@RequestParam Long productId) {
        return movements.findTop200ByProductIdOrderByIdDesc(productId).stream()
                .map(m -> new Movement(m.getCreatedAt(), m.getChange(), m.getStockAfter(), m.getReason(), m.getActor()))
                .toList();
    }
}
