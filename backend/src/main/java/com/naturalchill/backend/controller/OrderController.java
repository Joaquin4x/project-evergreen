package com.naturalchill.backend.controller;

import com.naturalchill.backend.dto.CreateOrderRequest;
import com.naturalchill.backend.dto.OrderResponseDTO;
import com.naturalchill.backend.dto.RegisterSaleRequest;
import com.naturalchill.backend.dto.UpdateOrderPaymentRequest;
import com.naturalchill.backend.dto.UpdateOrderStatusRequest;
import com.naturalchill.backend.entity.OrderStatus;
import com.naturalchill.backend.exception.TooManyRequestsException;
import com.naturalchill.backend.security.RateLimiter;
import com.naturalchill.backend.service.OrderService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private static final Logger log = LoggerFactory.getLogger(OrderController.class);

    private final OrderService orderService;
    private final RateLimiter limiter;

    public OrderController(OrderService orderService, RateLimiter limiter) {
        this.orderService = orderService;
        this.limiter = limiter;
    }

    /** Checkout: público (el cliente puede comprar sin cuenta), con tope por IP porque cada pedido reserva stock. */
    @PostMapping
    public ResponseEntity<OrderResponseDTO> create(
            @Valid @RequestBody CreateOrderRequest request,
            HttpServletRequest http) {
        if (!limiter.tryAcquire("order:ip:" + RateLimiter.clientIp(http), 10, Duration.ofMinutes(15))) {
            throw new TooManyRequestsException();
        }
        if (request.getCouponCode() != null && !request.getCouponCode().isBlank()) {
            CouponController.limit(limiter, http);
        }
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(orderService.createOrder(request));
        } catch (DataIntegrityViolationException e) {
            // Dos envíos de la misma compra a la vez: el otro ya la guardó y el próximo intento la devuelve.
            if (request.getRequestId() == null) throw e;
            log.warn("No se guardó el pedido del intento {}", request.getRequestId(), e);
            throw new IllegalArgumentException(
                    "Tu pedido ya se está registrando. Esperá unos segundos y volvé a confirmar.");
        }
    }

    /** Seguimiento público por código. */
    @GetMapping("/track/{code}")
    public OrderResponseDTO track(@PathVariable String code) {
        return orderService.track(code);
    }

    // ----- Admin (protegido en SecurityConfig) -----

    /** Carga una venta hecha fuera de la web. */
    @PostMapping("/sales")
    public ResponseEntity<OrderResponseDTO> registerSale(@Valid @RequestBody RegisterSaleRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.registerSale(request));
    }

    @GetMapping
    public List<OrderResponseDTO> findAll(@RequestParam(required = false) OrderStatus status) {
        return orderService.findAll(status);
    }

    @GetMapping("/{id}")
    public OrderResponseDTO findById(@PathVariable Long id) {
        return orderService.findById(id);
    }

    @PatchMapping("/{id}/status")
    public OrderResponseDTO changeStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateOrderStatusRequest request) {
        return orderService.changeStatus(id, request.getStatus(), request.getNote(), request.isRefund());
    }

    @PatchMapping("/{id}/payment")
    public OrderResponseDTO setPaid(
            @PathVariable Long id,
            @Valid @RequestBody UpdateOrderPaymentRequest request) {
        return orderService.setPaid(id, request.getPaid());
    }
}
