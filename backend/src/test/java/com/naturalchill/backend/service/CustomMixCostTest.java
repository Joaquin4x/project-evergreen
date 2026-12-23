package com.naturalchill.backend.service;

import com.naturalchill.backend.dto.CreateOrderRequest;
import com.naturalchill.backend.dto.MixComponentRequest;
import com.naturalchill.backend.dto.OrderItemRequest;
import com.naturalchill.backend.entity.*;
import com.naturalchill.backend.payment.MercadoPagoClient;
import com.naturalchill.backend.repository.*;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.context.ApplicationEventPublisher;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/** El costo de "Armá tu mix" incluye la bolsa en la que entra la mezcla. */
class CustomMixCostTest {

    private final OrderRepository orders = mock(OrderRepository.class);
    private final ProductRepository products = mock(ProductRepository.class);
    private final StoreInfoRepository storeInfo = mock(StoreInfoRepository.class);
    private final ShippingRatesRepository shippingRates = mock(ShippingRatesRepository.class);
    private final OrderService service = new OrderService(orders, products, mock(UserRepository.class),
            mock(ApplicationEventPublisher.class), mock(MercadoPagoClient.class), mock(CouponService.class),
            shippingRates, mock(StockHistory.class), storeInfo);

    private static Product ingredient(long id, String packaging250, String packaging500) {
        Product product = new Product();
        product.setId(id);
        product.setName("Fruto " + id);
        product.setPrice(new BigDecimal("100"));
        product.setCost(new BigDecimal("50"));
        product.setStock(5000);
        product.setMinimumStock(0);
        product.setStockUnit("GRAMS");
        product.setProductType("NORMAL");
        product.setMixIngredient(true);
        product.setActive(true);
        product.getPacks().add(pack(product, 250, packaging250));
        product.getPacks().add(pack(product, 500, packaging500));
        return product;
    }

    private static ProductPack pack(Product product, int grams, String packaging) {
        return ProductPack.builder().product(product).grams(grams).price(BigDecimal.TEN)
                .packagingCost(packaging == null ? null : new BigDecimal(packaging)).build();
    }

    private BigDecimal costOfMix(int gramsEach) {
        List<MixComponentRequest> components = List.of(new MixComponentRequest(), new MixComponentRequest());
        components.get(0).setProductId(1L);
        components.get(1).setProductId(2L);
        components.forEach(c -> c.setGrams(gramsEach));
        OrderItemRequest item = new OrderItemRequest();
        item.setComponents(components);
        item.setQuantity(1);
        CreateOrderRequest request = new CreateOrderRequest();
        request.setCustomerName("Ana");
        request.setCustomerPhone("099000000");
        request.setCustomerEmail("ana@example.com");
        request.setShippingMethod(ShippingMethod.PICKUP);
        request.setPaymentMethod(PaymentMethod.MERCADO_PAGO);
        request.setItems(List.of(item));
        when(products.findAllByIdForUpdate(any()))
                .thenReturn(List.of(ingredient(1L, "14", "20"), ingredient(2L, "15", null)));
        when(orders.save(any())).thenAnswer(call -> call.getArgument(0));
        when(shippingRates.current()).thenReturn(new ShippingRates());
        when(storeInfo.current()).thenReturn(new StoreInfo());

        service.createOrder(request);

        ArgumentCaptor<Order> saved = ArgumentCaptor.forClass(Order.class);
        verify(orders).save(saved.capture());
        return saved.getValue().getItems().get(0).getUnitCost();
    }

    @Test
    void upTo250UsesTheSmallBag() {
        assertEquals(0, costOfMix(125).compareTo(new BigDecimal("140"))); // 250 g = $125 + bolsa $15
    }

    @Test
    void biggerMixUsesTheNextBag() {
        assertEquals(0, costOfMix(150).compareTo(new BigDecimal("170"))); // 300 g = $150 + bolsa $20
    }
}
