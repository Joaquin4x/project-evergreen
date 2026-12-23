package com.naturalchill.backend.service;

import com.naturalchill.backend.dto.CreateOrderRequest;
import com.naturalchill.backend.dto.OrderItemRequest;
import com.naturalchill.backend.entity.*;
import com.naturalchill.backend.payment.MercadoPagoClient;
import com.naturalchill.backend.repository.OrderRepository;
import com.naturalchill.backend.repository.ProductRepository;
import com.naturalchill.backend.repository.ShippingRatesRepository;
import com.naturalchill.backend.repository.StoreInfoRepository;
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
    private final StoreInfoRepository storeInfo = mock(StoreInfoRepository.class);
    private final OrderService service = new OrderService(orders, products, mock(UserRepository.class),
            mock(ApplicationEventPublisher.class), mock(MercadoPagoClient.class), mock(CouponService.class), shippingRates,
            mock(StockHistory.class), storeInfo);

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
        when(storeInfo.current()).thenReturn(new StoreInfo());
    }

    private static CreateOrderRequest request(String shippingCost) {
        return request(shippingCost, PaymentMethod.MERCADO_PAGO);
    }

    private static CreateOrderRequest request(String shippingCost, PaymentMethod payment) {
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
        request.setPaymentMethod(payment);
        request.setItems(List.of(item));
        return request;
    }

    @Test
    void chargesTheSavedCost() {
        assertEquals(0, service.createOrder(request("190")).total().compareTo(new BigDecimal("390")));
        assertEquals(0, service.createOrder(request(null)).total().compareTo(new BigDecimal("390")));
    }

    @Test
    void transferGetsTheDiscountOnProductsOnly() {
        // 10% de $200 en productos; el envío de $190 no se rebaja.
        var order = service.createOrder(request("190", PaymentMethod.BANK_TRANSFER));
        assertEquals(0, order.paymentDiscount().compareTo(new BigDecimal("20")));
        assertEquals(0, order.total().compareTo(new BigDecimal("370")));
        assertNull(service.createOrder(request("190")).paymentDiscount());
    }

    @Test
    void roundsTheTransferDiscountToWholePesos() {
        assertEquals(0, service.transferDiscount(new BigDecimal("185")).compareTo(new BigDecimal("19")));
        assertEquals(0, service.transferDiscount(new BigDecimal("184")).compareTo(new BigDecimal("18")));
    }

    @Test
    void rejectsTheOrderWhenTheCustomerSawAnotherTotal() {
        CreateOrderRequest request = request("190");
        request.setExpectedTotal(new BigDecimal("340")); // vio la granola a $150
        var error = assertThrows(IllegalArgumentException.class, () -> service.createOrder(request));
        assertTrue(error.getMessage().contains("$390"), error.getMessage());
        verify(orders, never()).save(any());

        request.setExpectedTotal(new BigDecimal("390.4"));
        assertNotNull(service.createOrder(request));
    }

    @Test
    void retryingTheSamePurchaseReturnsTheFirstOrder() {
        CreateOrderRequest request = request("190");
        request.setRequestId("intento-1");
        String code = service.createOrder(request).code();
        var saved = org.mockito.ArgumentCaptor.forClass(Order.class);
        verify(orders).save(saved.capture());
        when(orders.findByRequestId("intento-1")).thenReturn(java.util.Optional.of(saved.getValue()));

        assertEquals(code, service.createOrder(request).code());
        verify(orders, times(1)).save(any());
    }

    @Test
    void rejectsTheOrderWhenTheCustomerSawAnotherCost() {
        assertThrows(IllegalArgumentException.class, () -> service.createOrder(request("170")));
        verify(orders, never()).save(any());
    }
}
