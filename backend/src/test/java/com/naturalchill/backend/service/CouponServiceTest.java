package com.naturalchill.backend.service;

import com.naturalchill.backend.entity.Coupon;
import com.naturalchill.backend.entity.OrderStatus;
import com.naturalchill.backend.repository.CouponRepository;
import com.naturalchill.backend.repository.OrderRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/** El cupón de bienvenida es de una persona, para su primera compra y de un solo uso. */
class CouponServiceTest {

    private static final BigDecimal SUBTOTAL = new BigDecimal("1000");

    private final CouponRepository coupons = mock(CouponRepository.class);
    private final OrderRepository orders = mock(OrderRepository.class);
    private final CouponService service = new CouponService(coupons, orders, mock(ApplicationEventPublisher.class));
    private Coupon welcome;

    @BeforeEach
    void createWelcomeCoupon() {
        when(coupons.save(any())).thenAnswer(call -> welcome = call.getArgument(0));
        service.sendWelcome("ana@mail.com", "Ana");
        when(coupons.findByCodeForUpdate(welcome.getCode())).thenReturn(Optional.of(welcome));
    }

    private BigDecimal redeem(String email) {
        return service.redeem(welcome.getCode(), SUBTOTAL, email).discount();
    }

    @Test
    void givesTenPercentOnce() {
        assertEquals(100, redeem(" Ana@Mail.com ").intValueExact());
        assertThrows(IllegalArgumentException.class, () -> redeem("ana@mail.com"));
    }

    @Test
    void rejectsAnotherEmailOrNone() {
        assertThrows(IllegalArgumentException.class, () -> redeem("otro@mail.com"));
        assertThrows(IllegalArgumentException.class, () -> redeem(null));
        assertEquals(0, welcome.getUses());
    }

    @Test
    void rejectsWhenTheCustomerAlreadyBought() {
        when(orders.existsByCustomerEmailIgnoreCaseAndStatusNot("ana@mail.com", OrderStatus.CANCELLED)).thenReturn(true);
        assertThrows(IllegalArgumentException.class, () -> redeem("ana@mail.com"));
    }
}
