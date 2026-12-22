package com.naturalchill.backend.service;

import com.naturalchill.backend.dto.CreateOrderRequest;
import com.naturalchill.backend.dto.OrderItemRequest;
import com.naturalchill.backend.entity.*;
import com.naturalchill.backend.payment.MercadoPagoClient;
import com.naturalchill.backend.repository.OrderRepository;
import com.naturalchill.backend.repository.ProductRepository;
import com.naturalchill.backend.repository.ShippingRatesRepository;
import com.naturalchill.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/** El pedido cobra el envío guardado en el panel y nunca uno distinto del que vio el cliente. */
class CheckoutShippingTest {

    private final OrderRepository orders = mock(OrderRepository.class);
    private final ProductRepository products = mock(ProductRepository.class);
    private final ShippingRatesRepository shippingRates = mock(ShippingRatesRepository.class);
    private final OrderService service = new OrderService(orders, products, mock(UserRepository.class),
            mock(ApplicationEventPublisher.class), mock(MercadoPagoClient.class), mock(CouponService.class), shippingRates,
            mock(StockHistory.class));

    @BeforeEach
    void setUp() {
        Product granola = new Product();
        granola.setId(1L);
        granola.setName("Granola");
        granola.setPrice(new BigDecimal("200"));
        granola.setStock(10);
        granola.setMinimumStock(0);
        granola.setStockUnit("UNITS");
        granola.setActive(true);
        when(products.findAllByIdForUpdate(any())).thenReturn(List.of(granola));
        when(orders.save(any())).thenAnswer(call -> call.getArgument(0));
        ShippingRates rates = new ShippingRates();
        rates.setMontevideo(new BigDecimal("190.00"));
        when(shippingRates.current()).thenReturn(rates);
    }

    private static CreateOrderRequest request(String shippingCost) {
        OrderItemRequest item = new OrderItemRequest();
        item.setProductId(1L);
        item.setQuantity(1);
        CreateOrderRequest request = new CreateOrderRequest();
        request.setCustomerName("Ana");
        request.setCustomerPhone("099000000");
        request.setCustomerEmail("ana@example.com");
        request.setShippingAddress("Calle 1");
        request.setShippingCity("Montevideo");
        request.setShippingMethod(ShippingMethod.MONTEVIDEO);
        request.setShippingCost(shippingCost == null ? null : new BigDecimal(shippingCost));
        request.setPaymentMethod(PaymentMethod.BANK_TRANSFER);
        request.setItems(List.of(item));
        return request;
    }

    @Test
    void chargesTheSavedCost() {
        assertEquals(0, service.createOrder(request("190")).total().compareTo(new BigDecimal("390")));
        assertEquals(0, service.createOrder(request(null)).total().compareTo(new BigDecimal("390")));
    }

    @Test
    void rejectsTheOrderWhenTheCustomerSawAnotherCost() {
        assertThrows(IllegalArgumentException.class, () -> service.createOrder(request("170")));
        verify(orders, never()).save(any());
    }
}
