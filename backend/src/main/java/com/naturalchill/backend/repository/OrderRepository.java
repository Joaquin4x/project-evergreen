package com.naturalchill.backend.repository;

import com.naturalchill.backend.entity.Order;
import com.naturalchill.backend.entity.OrderStatus;
import com.naturalchill.backend.entity.PaymentMethod;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    Optional<Order> findByCode(String code);

    /** Bloquea el pedido: para cambiarlo, dos acciones simultáneas van una después de la otra. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT o FROM Order o WHERE o.id = :id")
    Optional<Order> findByIdForUpdate(@Param("id") Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT o FROM Order o WHERE o.code = :code")
    Optional<Order> findByCodeForUpdate(@Param("code") String code);

    record PaymentState(boolean paid, PaymentMethod method) {
    }

    /** Sin cargar el pedido: si no, el bloqueo posterior devolvería esa copia vieja. */
    @Query("SELECT o.paid, o.paymentMethod FROM Order o WHERE o.code = :code")
    Optional<PaymentState> findPaymentStateByCode(@Param("code") String code);

    Optional<Order> findByRequestId(String requestId);

    boolean existsByCode(String code);

    boolean existsByCustomerEmailIgnoreCaseAndStatusNot(String email, OrderStatus status);

    List<Order> findAllByOrderByCreatedAtDesc();

    List<Order> findByStatusOrderByCreatedAtDesc(OrderStatus status);

    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);
}
