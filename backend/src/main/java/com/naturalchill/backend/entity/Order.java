package com.naturalchill.backend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
        name = "orders",
        uniqueConstraints = @UniqueConstraint(name = "uk_orders_code", columnNames = "code")
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Código público para que el cliente siga su pedido (no adivinable). */
    @Column(nullable = false, length = 20)
    private String code;

    /** Cliente con sesión iniciada, si la tenía al comprar. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private OrderStatus status;

    @Column(nullable = false, length = 150)
    private String customerName;

    @Column(nullable = false, length = 30)
    private String customerPhone;

    @Column(nullable = false, length = 150)
    private String customerEmail;

    @Column(length = 250)
    private String shippingAddress;

    @Column(length = 100)
    private String shippingCity;

    @Column(length = 500)
    private String notes;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ShippingMethod shippingMethod;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal shippingCost;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private PaymentMethod paymentMethod;

    @Column(nullable = false)
    @Builder.Default
    private Boolean paid = false;

    /** Número del pago en Mercado Pago, si se pagó por ahí. */
    @Column(length = 50)
    private String paymentReference;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal subtotal;

    /** Cupón usado, si hubo. */
    @Column(length = 30)
    private String couponCode;

    /** Descuento del cupón. Null en pedidos sin cupón. */
    @Column(precision = 10, scale = 2)
    private BigDecimal discount;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal total;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id ASC")
    @Builder.Default
    private List<OrderItem> items = new ArrayList<>();

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("changedAt ASC, id ASC")
    @Builder.Default
    private List<OrderStatusChange> statusHistory = new ArrayList<>();

    public void addItem(OrderItem item) {
        item.setOrder(this);
        items.add(item);
    }

    public void recordStatus(OrderStatus newStatus, String note) {
        this.status = newStatus;
        statusHistory.add(OrderStatusChange.builder()
                .order(this)
                .status(newStatus)
                .note(note)
                .changedAt(LocalDateTime.now())
                .build());
    }

    @PrePersist
    public void prePersist() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
        if (paid == null) {
            paid = false;
        }
    }

    @PreUpdate
    public void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
