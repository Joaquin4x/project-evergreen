package com.naturalchill.backend.controller;

import com.naturalchill.backend.entity.ShippingRates;
import com.naturalchill.backend.repository.ShippingRatesRepository;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/shipping")
public class ShippingController {

    private final ShippingRatesRepository rates;

    public ShippingController(ShippingRatesRepository rates) {
        this.rates = rates;
    }

    /** Público: lo usan el carrito, el checkout y los textos de la tienda. */
    @GetMapping
    public ShippingRates get() {
        return rates.current();
    }

    /** Solo admin (protegido en SecurityConfig). Los pedidos ya hechos conservan su costo. */
    @PutMapping
    public ShippingRates update(@Valid @RequestBody ShippingRates request) {
        return rates.save(request);
    }
}
