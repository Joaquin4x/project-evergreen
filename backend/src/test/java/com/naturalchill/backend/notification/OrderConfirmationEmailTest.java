package com.naturalchill.backend.notification;

import com.naturalchill.backend.entity.*;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertTrue;

class OrderConfirmationEmailTest {

    /** Un dato viejo acá manda la plata a otra cuenta. */
    @Test
    void usesTheAccountAndWhatsappSavedInThePanel() {
        Order order = Order.builder().code("EG-1").customerName("Ana Paz").paymentMethod(PaymentMethod.BANK_TRANSFER)
                .shippingMethod(ShippingMethod.PICKUP).shippingCost(BigDecimal.ZERO)
                .subtotal(BigDecimal.TEN).total(BigDecimal.TEN).paid(false).build();
        StoreInfo store = new StoreInfo();
        store.setTransferAccount("Banco BROU N° 777");
        store.setWhatsapp("099123456");
        OrderConfirmationEmail email = new OrderConfirmationEmail(order, store, "http://tienda");

        for (String body : new String[]{email.text(), email.html()}) {
            assertTrue(body.contains("Banco BROU N° 777"), body);
            assertTrue(body.contains("099123456"), body);
        }
        assertTrue(email.html().contains("https://wa.me/59899123456"));
    }
}
