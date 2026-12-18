package com.naturalchill.backend.repository;

import com.naturalchill.backend.entity.ShippingRates;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ShippingRatesRepository extends JpaRepository<ShippingRates, Long> {

    /** Los costos guardados, o los iniciales si nunca se cambiaron. */
    default ShippingRates current() {
        return findById(ShippingRates.ID).orElseGet(ShippingRates::new);
    }
}
