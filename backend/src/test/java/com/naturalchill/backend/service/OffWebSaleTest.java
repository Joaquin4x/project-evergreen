package com.naturalchill.backend.service;

import com.naturalchill.backend.dto.CreateOrderRequest;
import com.naturalchill.backend.dto.OrderItemRequest;
import com.naturalchill.backend.dto.OrderResponseDTO;
import com.naturalchill.backend.dto.RegisterSaleRequest;
import com.naturalchill.backend.entity.*;
import com.naturalchill.backend.notification.OrderCreatedEvent;
import com.naturalchill.backend.payment.MercadoPagoClient;
import com.naturalchill.backend.repository.OrderRepository;
import com.naturalchill.backend.repository.ProductRepository;
import com.naturalchill.backend.repository.ShippingRatesRepository;
import com.naturalchill.backend.repository.StockMovementRepository;
import com.naturalchill.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/** Una venta fuera de la web descuenta stock, queda finalizada, no manda mails y se puede anular. */
class OffWebSaleTest {

    private final OrderRepository orders = mock(OrderRepository.class);
    private final ProductRepository products = mock(ProductRepository.class);
    private final ApplicationEventPublisher events = mock(ApplicationEventPublisher.class);
    private final ShippingRatesRepository shippingRates = mock(ShippingRatesRepository.class);
    private final StockMovementRepository movements = mock(StockMovementRepository.class);
    private final OrderService service = new OrderService(orders, products, mock(UserRepository.class), events,
            mock(MercadoPagoClient.class), mock(CouponService.class), shippingRates, new StockHistory(movements),
            mock(com.naturalchill.backend.repository.StoreInfoRepository.class));
    private final Product granola = new Product();

    @BeforeEach
    void setUp() {
        granola.setId(1L);
        granola.setName("Granola");
        granola.setPrice(new BigDecimal("200"));
        granola.setStock(10);
        granola.setMinimumStock(0);
        granola.setStockUnit("UNITS");
        granola.setActive(true);
        when(products.findAllByIdForUpdate(any())).thenReturn(List.of(granola));
        when(orders.save(any())).thenAnswer(call -> call.getArgument(0));
    }

    private static List<OrderItemRequest> items() {
        OrderItemRequest item = new OrderItemRequest();
        item.setProductId(1L);
        item.setQuantity(3);
        return List.of(item);
    }

    private OrderResponseDTO sell(String discount) {
        return service.registerSale(new RegisterSaleRequest(null, null, null, null, PaymentMethod.CASH, true,
                discount == null ? null : new BigDecimal(discount), items()));
    }

    @Test
    void discountsStockAndFinishesWithoutNotifyingANewOrder() {
        OrderResponseDTO sale = sell("50");
        assertEquals(7, granola.getStock());
        assertEquals(OrderStatus.COMPLETED, sale.status());
        assertEquals(0, sale.total().compareTo(new BigDecimal("550")));
        assertTrue(sale.paid());
        verify(events, never()).publishEvent(any(OrderCreatedEvent.class));
    }

    @Test
    void canBeCancelledAndGivesTheStockBack() {
        sell(null);
        ArgumentCaptor<Order> saved = ArgumentCaptor.forClass(Order.class);
        verify(orders).save(saved.capture());
        when(orders.findByIdForUpdate(5L)).thenReturn(Optional.of(saved.getValue()));
        SecurityContextHolder.getContext().setAuthentication(
                new TestingAuthenticationToken("admin@naturalchill.test", null, "ROLE_ADMIN"));
        try {
            service.changeStatus(5L, OrderStatus.CANCELLED, null, false);
        } finally {
            SecurityContextHolder.clearContext();
        }
        assertEquals(10, granola.getStock());

        // Queda anotada la venta y la devolución, con quién la hizo.
        String code = saved.getValue().getCode();
        ArgumentCaptor<StockMovement> logged = ArgumentCaptor.forClass(StockMovement.class);
        verify(movements, times(2)).save(logged.capture());
        StockMovement sale = logged.getAllValues().get(0), back = logged.getAllValues().get(1);
        assertEquals(List.of(-3, 7, "Venta fuera de la web " + code, "Tienda online"),
                List.of(sale.getChange(), sale.getStockAfter(), sale.getReason(), sale.getActor()));
        assertEquals(List.of(3, 10, "Pedido " + code + " cancelado", "admin@naturalchill.test"),
                List.of(back.getChange(), back.getStockAfter(), back.getReason(), back.getActor()));
    }

    @Test
    void keepsTheCostOfTheMomentAndShowsItOnlyToTheAdmin() {
        granola.setCost(new BigDecimal("120"));
        assertNull(sell(null).items().getFirst().unitCost());

        SecurityContextHolder.getContext().setAuthentication(
                new TestingAuthenticationToken("admin", null, "ROLE_ADMIN"));
        try {
            assertEquals(new BigDecimal("120"), sell(null).items().getFirst().unitCost());
        } finally {
            SecurityContextHolder.clearContext();
        }
    }

    @Test
    void bulkCostIsPer100Grams() {
        granola.setStockUnit("GRAMS");
        granola.setCost(new BigDecimal("45.50"));
        assertEquals(new BigDecimal("113.75"), granola.costOf(250));
        granola.setCost(null);
        assertNull(granola.costOf(250));
    }

    @Test
    void rejectsADiscountBiggerThanTheSale() {
        assertThrows(IllegalArgumentException.class, () -> sell("600.01"));
    }

    @Test
    void customersCannotChooseCash() {
        CreateOrderRequest request = new CreateOrderRequest();
        request.setPaymentMethod(PaymentMethod.CASH);
        request.setShippingMethod(ShippingMethod.PICKUP);
        request.setItems(items());
        assertThrows(IllegalArgumentException.class, () -> service.createOrder(request));
        assertEquals(10, granola.getStock());
    }
}
