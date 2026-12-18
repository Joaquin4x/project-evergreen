package com.naturalchill.backend.service;

import com.naturalchill.backend.dto.CouponDTO;
import com.naturalchill.backend.entity.Coupon;
import com.naturalchill.backend.entity.OrderStatus;
import com.naturalchill.backend.notification.WelcomeCouponEvent;
import com.naturalchill.backend.repository.CouponRepository;
import com.naturalchill.backend.repository.OrderRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Locale;

@Service
public class CouponService {

    /** El servidor corre en UTC: el cupón vence a la medianoche de Uruguay. */
    private static final ZoneId STORE_ZONE = ZoneId.of("America/Montevideo");
    private static final String NOT_FOUND = "Ese cupón no existe o ya no está disponible.";

    private static final int WELCOME_PERCENT = 10;
    /** Sin letras ni números que se confundan (I, O, 0, 1). */
    private static final String CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    private final CouponRepository repository;
    private final OrderRepository orders;
    private final ApplicationEventPublisher events;
    private final SecureRandom random = new SecureRandom();

    public CouponService(CouponRepository repository, OrderRepository orders, ApplicationEventPublisher events) {
        this.repository = repository;
        this.orders = orders;
        this.events = events;
    }

    // ----- Registro -----

    /** Crea el cupón de la primera compra y lo manda por email. No hace nada si ese email ya compró como invitado. */
    @Transactional
    public void sendWelcome(String email, String firstName) {
        if (hasBought(email)) {
            return;
        }
        StringBuilder code = new StringBuilder("HOLA-");
        for (int i = 0; i < 8; i++) {
            code.append(CODE_ALPHABET.charAt(random.nextInt(CODE_ALPHABET.length())));
        }
        Coupon coupon = new Coupon();
        coupon.setCode(code.toString());
        coupon.setPercentage(true);
        coupon.setAmount(BigDecimal.valueOf(WELCOME_PERCENT));
        coupon.setMaxUses(1);
        coupon.setEmail(email);
        repository.save(coupon);
        // El código va solo por email: así hay que tener acceso a esa casilla para usarlo.
        events.publishEvent(new WelcomeCouponEvent(email, firstName, coupon.getCode(), WELCOME_PERCENT));
    }

    // ----- Checkout -----

    /** Cuánto descontaría hoy, sin gastar un uso. */
    @Transactional(readOnly = true)
    public BigDecimal preview(String code, BigDecimal subtotal, String email) {
        Coupon coupon = repository.findByCode(normalize(code))
                .orElseThrow(() -> new IllegalArgumentException(NOT_FOUND));
        return discount(coupon, subtotal, email);
    }

    public record Redeemed(String code, BigDecimal discount) {
    }

    /** Valida el cupón y le suma un uso, dentro de la transacción del pedido. */
    @Transactional
    public Redeemed redeem(String code, BigDecimal subtotal, String email) {
        Coupon coupon = repository.findByCodeForUpdate(normalize(code))
                .orElseThrow(() -> new IllegalArgumentException(NOT_FOUND));
        BigDecimal discount = discount(coupon, subtotal, email);
        coupon.setUses(coupon.getUses() + 1);
        return new Redeemed(coupon.getCode(), discount);
    }

    /** Devuelve el uso de un pedido cancelado. El cupón puede haberse eliminado. */
    @Transactional
    public void release(String code) {
        repository.findByCodeForUpdate(code).ifPresent(c -> c.setUses(Math.max(0, c.getUses() - 1)));
    }

    private BigDecimal discount(Coupon coupon, BigDecimal subtotal, String email) {
        BigDecimal discount = coupon.discountFor(subtotal, LocalDate.now(STORE_ZONE));
        if (coupon.getEmail() != null) {
            if (email == null || !coupon.getEmail().equalsIgnoreCase(email.trim())) {
                throw new IllegalArgumentException(
                        "Ese cupón es personal: completá tus datos con el email con el que creaste la cuenta.");
            }
            if (hasBought(coupon.getEmail())) {
                throw new IllegalArgumentException("Ese cupón es solo para la primera compra.");
            }
        }
        return discount;
    }

    private boolean hasBought(String email) {
        return orders.existsByCustomerEmailIgnoreCaseAndStatusNot(email, OrderStatus.CANCELLED);
    }

    // ----- Admin -----

    @Transactional(readOnly = true)
    public List<CouponDTO> findAll() {
        return repository.findAllByOrderByIdDesc().stream().map(CouponDTO::from).toList();
    }

    @Transactional
    public CouponDTO create(CouponDTO dto) {
        return save(new Coupon(), dto);
    }

    @Transactional
    public CouponDTO update(Long id, CouponDTO dto) {
        return save(repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Ese cupón ya no existe.")), dto);
    }

    @Transactional
    public void delete(Long id) {
        repository.deleteById(id);
    }

    private CouponDTO save(Coupon coupon, CouponDTO dto) {
        String code = normalize(dto.code());
        if (dto.percentage() && dto.amount().intValue() > Coupon.MAX_PERCENT) {
            throw new IllegalArgumentException("El descuento máximo es " + Coupon.MAX_PERCENT + " %.");
        }
        repository.findByCode(code).filter(other -> !other.getId().equals(coupon.getId())).ifPresent(other -> {
            throw new IllegalArgumentException("Ya existe un cupón con el código " + code + ".");
        });
        coupon.setCode(code);
        coupon.setPercentage(dto.percentage());
        coupon.setAmount(dto.amount());
        coupon.setMinimumSubtotal(dto.minimumSubtotal());
        coupon.setExpiresOn(dto.expiresOn());
        coupon.setMaxUses(dto.maxUses());
        coupon.setActive(dto.active());
        return CouponDTO.from(repository.save(coupon));
    }

    private static String normalize(String code) {
        return code.trim().toUpperCase(Locale.ROOT);
    }
}
