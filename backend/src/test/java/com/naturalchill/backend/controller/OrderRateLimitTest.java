package com.naturalchill.backend.controller;

import com.naturalchill.backend.dto.CreateOrderRequest;
import com.naturalchill.backend.exception.TooManyRequestsException;
import com.naturalchill.backend.security.RateLimiter;
import com.naturalchill.backend.service.OrderService;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class OrderRateLimitTest {

    @Test
    void stopsTheEleventhOrderFromTheSameIp() {
        OrderService service = mock(OrderService.class);
        OrderController controller = new OrderController(service, new RateLimiter());
        CreateOrderRequest order = new CreateOrderRequest();

        for (int i = 0; i < 10; i++) {
            controller.create(order, from("203.0.113.7"));
        }
        assertThrows(TooManyRequestsException.class, () -> controller.create(order, from("203.0.113.7")));
        verify(service, times(10)).createOrder(any());

        assertDoesNotThrow(() -> controller.create(order, from("203.0.113.8")));
    }

    private static MockHttpServletRequest from(String ip) {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("X-Real-IP", ip);
        return request;
    }
}
