package com.naturalchill.backend.security;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;

import static org.junit.jupiter.api.Assertions.*;

class RateLimiterTest {

    private static final class TestClock extends Clock {
        long millis;

        @Override public long millis() { return millis; }
        @Override public Instant instant() { return Instant.ofEpochMilli(millis); }
        @Override public ZoneId getZone() { return ZoneOffset.UTC; }
        @Override public Clock withZone(ZoneId zone) { return this; }
    }

    @Test
    void blocksAfterMaxAndResetsWhenWindowEnds() {
        TestClock clock = new TestClock();
        RateLimiter limiter = new RateLimiter(clock);
        Duration window = Duration.ofMinutes(15);
        for (int i = 0; i < 3; i++) {
            assertTrue(limiter.tryAcquire("k", 3, window));
        }
        assertFalse(limiter.tryAcquire("k", 3, window));
        assertTrue(limiter.tryAcquire("other", 3, window));
        clock.millis += window.toMillis();
        assertTrue(limiter.tryAcquire("k", 3, window));
    }

    @Test
    void clientIpUsesLastForwardedValue() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRemoteAddr("10.0.0.1");
        assertEquals("10.0.0.1", RateLimiter.clientIp(request));
        request.addHeader("X-Forwarded-For", "1.1.1.1, 203.0.113.7");
        assertEquals("203.0.113.7", RateLimiter.clientIp(request));
    }
}
