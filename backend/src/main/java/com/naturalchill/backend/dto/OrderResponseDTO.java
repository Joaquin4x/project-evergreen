package com.naturalchill.backend.dto;

import com.naturalchill.backend.entity.OrderStatus;
import com.naturalchill.backend.entity.PaymentMethod;
import com.naturalchill.backend.entity.ShippingMethod;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Pedido tal como lo ve el admin. En el seguimiento público
 * se omiten los datos de contacto (teléfono, email, dirección).
 */
public record OrderResponseDTO(
        Long id,
        String code,
        OrderStatus status,
        List<OrderStatus> nextStatuses,
        String customerName,
        String customerPhone,
        String customerEmail,
        String shippingAddress,
        String shippingCity,
        String notes,
        ShippingMethod shippingMethod,
        BigDecimal shippingCost,
        PaymentMethod paymentMethod,
        Boolean paid,
        /** Número del pago en Mercado Pago (solo para el admin). */
        String paymentReference,
        /** Cobros para resolver a mano (solo para el admin). */
        String paymentAlert,
        BigDecimal subtotal,
        String couponCode,
        /** Descuento del cupón o de una venta fuera de la web; null si no hubo. */
        BigDecimal discount,
        /** Descuento por pagar por transferencia; null si no hubo. */
        BigDecimal paymentDiscount,
        BigDecimal total,
        /** Cargada desde el panel (WhatsApp, en persona). */
        boolean offWeb,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        List<Item> items,
        List<StatusChange> statusHistory) {

    public record Item(
            Long productId,
            String name,
            Integer quantity,
            BigDecimal unitPrice,
            /** Solo para el admin; null también si no se conocía al vender. */
            BigDecimal unitCost,
            BigDecimal subtotal,
            List<Component> components) {
    }

    public record Component(Long productId, String name, Integer grams) {
    }

    public record StatusChange(OrderStatus status, String note, LocalDateTime changedAt) {
    }
}
