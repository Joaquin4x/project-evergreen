package com.naturalchill.backend.entity;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

class CouponTest {

    private static final LocalDate TODAY = LocalDate.of(2026, 12, 18);

    private static Coupon coupon(boolean percentage, int amount) {
        Coupon c = new Coupon();
        c.setCode("TEST");
        c.setPercentage(percentage);
        c.setAmount(BigDecimal.valueOf(amount));
        return c;
    }

    private static int discount(Coupon c, String subtotal) {
        return c.discountFor(new BigDecimal(subtotal), TODAY).intValueExact();
    }

    private static void rejected(Coupon c, String subtotal) {
        assertThrows(IllegalArgumentException.class, () -> c.discountFor(new BigDecimal(subtotal), TODAY));
    }

    @Test
    void percentageRoundsDownToWholePesos() {
        assertEquals(100, discount(coupon(true, 10), "1000"));
        assertEquals(43, discount(coupon(true, 10), "439"));
        assertEquals(0, discount(coupon(true, 90), "1"));
    }

    @Test
    void fixedAmountNeverCoversTheWholePurchase() {
        assertEquals(200, discount(coupon(false, 200), "201"));
        rejected(coupon(false, 200), "200");
    }

    @Test
    void minimumIsInclusive() {
        Coupon c = coupon(true, 10);
        c.setMinimumSubtotal(new BigDecimal("500"));
        assertEquals(50, discount(c, "500"));
        rejected(c, "499.99");
    }

    @Test
    void worksUntilTheExpirationDayIncluded() {
        Coupon c = coupon(true, 10);
        c.setExpiresOn(TODAY);
        assertEquals(10, discount(c, "100"));
        c.setExpiresOn(TODAY.minusDays(1));
        rejected(c, "100");
    }

    @Test
    void stopsAtMaxUsesOrWhenInactive() {
        Coupon c = coupon(true, 10);
        c.setMaxUses(2);
        c.setUses(1);
        assertEquals(10, discount(c, "100"));
        c.setUses(2);
        rejected(c, "100");
        Coupon off = coupon(true, 10);
        off.setActive(false);
        rejected(off, "100");
    }
}
