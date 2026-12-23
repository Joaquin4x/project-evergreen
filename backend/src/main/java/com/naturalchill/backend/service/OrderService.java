package com.naturalchill.backend.service;

import com.naturalchill.backend.notification.OrderCreatedEvent;
import com.naturalchill.backend.notification.LowStockEvent;
import org.springframework.context.ApplicationEventPublisher;

import com.naturalchill.backend.dto.CreateOrderRequest;
import com.naturalchill.backend.dto.MixComponentRequest;
import com.naturalchill.backend.dto.OrderItemRequest;
import com.naturalchill.backend.dto.OrderResponseDTO;
import com.naturalchill.backend.dto.RegisterSaleRequest;
import com.naturalchill.backend.entity.*;
import com.naturalchill.backend.exception.OrderNotFoundException;
import com.naturalchill.backend.payment.MercadoPagoClient;
import com.naturalchill.backend.repository.OrderRepository;
import com.naturalchill.backend.repository.ProductRepository;
import com.naturalchill.backend.repository.ShippingRatesRepository;
import com.naturalchill.backend.repository.StoreInfoRepository;
import com.naturalchill.backend.repository.UserRepository;
import com.naturalchill.backend.security.CurrentUser;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.security.SecureRandom;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class OrderService {

    /** Peso máximo de una mezcla personalizada, en gramos. */
    public static final int MAX_MIX_GRAMS = 500;

    /**
     * Un producto a granel (stock en gramos) se vende en el catálogo por unidades
     * de este peso, y su precio es el de esa unidad.
     */
    public static final int GRAMS_PER_UNIT = 100;

    private static final BigDecimal GRAMS_PER_PRICE_UNIT = BigDecimal.valueOf(GRAMS_PER_UNIT);
    private static final String CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final int CODE_LENGTH = 8;

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ApplicationEventPublisher events;
    private final MercadoPagoClient mercadoPago;
    private final CouponService coupons;
    private final ShippingRatesRepository shippingRates;
    private final StockHistory stockHistory;
    private final StoreInfoRepository storeInfo;
    private final SecureRandom random = new SecureRandom();

    public OrderService(
            OrderRepository orderRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            ApplicationEventPublisher events,
            MercadoPagoClient mercadoPago,
            CouponService coupons,
            ShippingRatesRepository shippingRates,
            StockHistory stockHistory,
            StoreInfoRepository storeInfo) {
        this.stockHistory = stockHistory;
        this.storeInfo = storeInfo;
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.events = events;
        this.mercadoPago = mercadoPago;
        this.coupons = coupons;
        this.shippingRates = shippingRates;
    }

    // =====================================================
    // CONFIRMACIÓN: valida precios y stock, descuenta stock
    // =====================================================

    @Transactional
    public OrderResponseDTO createOrder(CreateOrderRequest request) {
        String requestId = trimToNull(request.getRequestId());
        if (requestId != null) {
            Optional<Order> existing = orderRepository.findByRequestId(requestId);
            if (existing.isPresent()) {
                return toDto(existing.get(), true);
            }
        }

        validateShippingData(request);
        if (request.getPaymentMethod() == PaymentMethod.CASH) {
            throw new IllegalArgumentException("Elegí transferencia o Mercado Pago.");
        }

        User user = currentUser().orElse(null);
        Order order = Order.builder()
                .code(generateUniqueCode())
                .requestId(requestId)
                .user(user)
                .customerName(request.getCustomerName().trim())
                .customerPhone(request.getCustomerPhone().trim())
                .customerEmail(request.getCustomerEmail().trim())
                .shippingAddress(trimToNull(request.getShippingAddress()))
                .shippingCity(trimToNull(request.getShippingCity()))
                .notes(trimToNull(request.getNotes()))
                .shippingMethod(request.getShippingMethod())
                .paymentMethod(request.getPaymentMethod())
                .paid(false)
                .build();

        List<LowStockEvent.Item> lowStock = addItems(order, request.getItems());
        BigDecimal subtotal = order.getSubtotal();

        // El envío gratis se decide por lo que suman los productos, antes del descuento.
        order.setShippingCost(shippingRates.current().costFor(request.getShippingMethod(), subtotal));
        if (request.getShippingCost() != null && request.getShippingCost().compareTo(order.getShippingCost()) != 0) {
            throw new IllegalArgumentException("El costo de envío cambió. Revisá el total y volvé a confirmar.");
        }
        BigDecimal total = subtotal.add(order.getShippingCost());
        if (!isBlank(request.getCouponCode())) {
            CouponService.Redeemed coupon = coupons.redeem(
                    request.getCouponCode(), subtotal, order.getCustomerEmail());
            order.setCouponCode(coupon.code());
            order.setDiscount(coupon.discount());
            total = total.subtract(coupon.discount());
        }
        if (request.getPaymentMethod() == PaymentMethod.BANK_TRANSFER) {
            BigDecimal transferDiscount = transferDiscount(
                    subtotal.subtract(Objects.requireNonNullElse(order.getDiscount(), BigDecimal.ZERO)));
            if (transferDiscount.signum() > 0) {
                order.setPaymentDiscount(transferDiscount);
                total = total.subtract(transferDiscount);
            }
        }
        // Se tolera $1: el navegador puede redondear los centavos distinto.
        if (request.getExpectedTotal() != null
                && request.getExpectedTotal().subtract(total).abs().compareTo(BigDecimal.ONE) > 0) {
            throw new IllegalArgumentException("Algún precio o descuento cambió y el total ahora es $"
                    + total.stripTrailingZeros().toPlainString() + ". Revisá el pedido"
                    + (order.getCouponCode() == null ? "" : ", aplicá el cupón de nuevo") + " y volvé a confirmar.");
        }
        order.setTotal(total);
        order.recordStatus(OrderStatus.CONFIRMED, "Pedido confirmado: precios y stock validados.");

        Order saved = orderRepository.save(order);
        // El aviso al admin sale recién cuando la transacción se confirma.
        events.publishEvent(new OrderCreatedEvent(saved.getId()));
        publishLowStock(lowStock);
        return toDto(saved, true);
    }

    /** Venta por WhatsApp o en persona: ya entregada, sin envío y sin mails al cliente ni de pedido nuevo. */
    @Transactional
    public OrderResponseDTO registerSale(RegisterSaleRequest request) {
        Order order = Order.builder()
                .code(generateUniqueCode())
                .offWeb(true)
                .customerName(isBlank(request.customerName()) ? "Sin nombre" : request.customerName().trim())
                .customerPhone(Objects.requireNonNullElse(request.customerPhone(), "").trim())
                .customerEmail(Objects.requireNonNullElse(request.customerEmail(), "").trim())
                .notes(trimToNull(request.notes()))
                .shippingMethod(ShippingMethod.PICKUP)
                .shippingCost(BigDecimal.ZERO)
                .paymentMethod(request.paymentMethod())
                .paid(request.paid())
                .build();

        List<LowStockEvent.Item> lowStock = addItems(order, request.items());

        BigDecimal discount = Objects.requireNonNullElse(request.discount(), BigDecimal.ZERO);
        if (discount.compareTo(order.getSubtotal()) > 0) {
            throw new IllegalArgumentException("El descuento es mayor que la venta.");
        }
        if (discount.signum() > 0) {
            order.setDiscount(discount);
        }
        order.setTotal(order.getSubtotal().subtract(discount));
        order.recordStatus(OrderStatus.COMPLETED, "Venta fuera de la web cargada desde el panel.");

        Order saved = orderRepository.save(order);
        publishLowStock(lowStock);
        return toDto(saved, true);
    }

    private void publishLowStock(List<LowStockEvent.Item> lowStock) {
        if (!lowStock.isEmpty()) {
            events.publishEvent(new LowStockEvent(lowStock));
        }
    }

    /**
     * Agrega las líneas con los precios actuales, descuenta el stock y fija el subtotal.
     * Devuelve los productos que quedaron con poco stock.
     */
    private List<LowStockEvent.Item> addItems(Order order, List<OrderItemRequest> itemRequests) {

        // Bloquea todos los productos involucrados antes de mirar su stock.
        Set<Long> productIds = new HashSet<>();
        for (OrderItemRequest item : itemRequests) {
            validateItemShape(item);
            if (item.getProductId() != null) {
                productIds.add(item.getProductId());
            } else {
                item.getComponents().forEach(c -> productIds.add(c.getProductId()));
            }
        }

        Map<Long, Product> products = productRepository.findAllByIdForUpdate(productIds)
                .stream()
                .collect(Collectors.toMap(Product::getId, Function.identity()));

        for (Long id : productIds) {
            if (!products.containsKey(id)) {
                throw new IllegalArgumentException("El producto con ID " + id + " no existe.");
            }
        }

        // Lo que hay que descontar de cada producto (unidades o gramos).
        Map<Long, Integer> required = new HashMap<>();

        for (OrderItemRequest itemRequest : itemRequests) {
            int quantity = itemRequest.getQuantity();

            if (itemRequest.getProductId() != null) {
                Product product = products.get(itemRequest.getProductId());
                ensureActive(product);

                Integer packGrams = null;
                BigDecimal unitPrice = product.getPrice();
                String name = product.getName();
                int stockPerUnit = stockPerUnit(product);

                if (product.soldInPacks()) {
                    Integer grams = itemRequest.getGrams();
                    BigDecimal packPrice = grams == null ? null : product.packPrice(grams);
                    if (packPrice == null) {
                        throw new IllegalArgumentException(
                                "Elegí un tamaño disponible de " + product.getName() + ".");
                    }
                    packGrams = grams;
                    unitPrice = packPrice;
                    stockPerUnit = grams;
                }

                // Detalle que se guarda en el nombre de la línea: tamaño y sal.
                List<String> details = new ArrayList<>();
                if (packGrams != null) {
                    details.add(Product.packLabel(packGrams));
                }
                if (Boolean.TRUE.equals(product.getSaltChoice())) {
                    if (itemRequest.getSalted() == null) {
                        throw new IllegalArgumentException(
                                "Elegí si querés " + product.getName() + " con sal o sin sal.");
                    }
                    details.add(itemRequest.getSalted() ? "con sal" : "sin sal");
                }
                if (!details.isEmpty()) {
                    name = product.getName() + " (" + String.join(", ", details) + ")";
                }

                required.merge(product.getId(), stockPerUnit * quantity, Integer::sum);

                order.addItem(OrderItem.builder()
                        .product(product)
                        .name(name)
                        .quantity(quantity)
                        .packGrams(packGrams)
                        .unitPrice(unitPrice)
                        .unitCost(packGrams != null ? product.packCost(packGrams) : product.costOf(stockPerUnit))
                        .subtotal(unitPrice.multiply(BigDecimal.valueOf(quantity)))
                        .build());
            } else {
                CustomMix mix = buildCustomMix(itemRequest.getComponents(), products, order.getUser());
                for (CustomMixComponent component : mix.getComponents()) {
                    required.merge(
                            component.getProduct().getId(),
                            component.getGrams() * quantity,
                            Integer::sum);
                }

                order.addItem(OrderItem.builder()
                        .customMix(mix)
                        .name("Mezcla personalizada (" + mix.getTotalGrams() + " g)")
                        .quantity(quantity)
                        .unitPrice(mix.getTotalPrice())
                        .unitCost(mixCost(mix))
                        .subtotal(mix.getTotalPrice().multiply(BigDecimal.valueOf(quantity)))
                        .build());
            }
        }

        // Verificar todo el stock antes de modificar nada.
        required.forEach((productId, amount) -> {
            Product product = products.get(productId);
            if (product.getStock() < amount) {
                String unit = "GRAMS".equals(product.getStockUnit()) ? " g" : "";
                throw new IllegalArgumentException(
                        "No hay stock suficiente de " + product.getName()
                                + ". Disponible: " + product.getStock() + unit
                                + ", pedido: " + amount + unit + ".");
            }
        });

        List<LowStockEvent.Item> lowStock = new ArrayList<>();
        required.forEach((productId, amount) -> {
            Product product = products.get(productId);
            int before = product.getStock();
            product.setStock(before - amount);
            stockHistory.record(product, before,
                    (Boolean.TRUE.equals(order.getOffWeb()) ? "Venta fuera de la web " : "Pedido ") + order.getCode());
            LowStockEvent.Item item = LowStockEvent.crossed(product, before);
            if (item != null) {
                lowStock.add(item);
            }
        });

        BigDecimal subtotal = order.getItems().stream()
                .map(OrderItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        order.setSubtotal(subtotal);
        return lowStock;
    }

    // =====================================================
    // CONSULTAS
    // =====================================================

    @Transactional(readOnly = true)
    public List<OrderResponseDTO> findAll(OrderStatus status) {
        List<Order> orders = status == null
                ? orderRepository.findAllByOrderByCreatedAtDesc()
                : orderRepository.findByStatusOrderByCreatedAtDesc(status);

        return orders.stream().map(o -> toDto(o, true)).toList();
    }

    @Transactional(readOnly = true)
    public OrderResponseDTO findById(Long id) {
        return toDto(getOrder(id), true);
    }

    /** Pedidos hechos con la sesión iniciada, con la misma vista que el seguimiento público. Los de invitado no se asocian aunque usen el mismo email (no está verificado). */
    @Transactional(readOnly = true)
    public List<OrderResponseDTO> findByUser(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .map(user -> orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                        .map(o -> toDto(o, false)).toList())
                .orElse(List.of());
    }

    /** Seguimiento público por código: sin datos de contacto. */
    @Transactional(readOnly = true)
    public OrderResponseDTO track(String code) {
        Order order = orderRepository.findByCode(code.trim().toUpperCase(Locale.ROOT))
                .orElseThrow(() -> new OrderNotFoundException(
                        "No encontramos un pedido con ese código."));
        return toDto(order, false);
    }

    // =====================================================
    // PREPARACIÓN → ENTREGA → FINALIZADO (admin)
    // =====================================================

    @Transactional
    public OrderResponseDTO changeStatus(Long id, OrderStatus newStatus, String note, boolean refund) {
        Order order = getOrderForUpdate(id);

        Set<OrderStatus> allowed = order.nextStatuses();
        if (!allowed.contains(newStatus)) {
            throw new IllegalArgumentException(
                    "No se puede pasar un pedido de " + order.getStatus()
                            + " a " + newStatus + ".");
        }

        note = trimToNull(note);
        if (newStatus == OrderStatus.CANCELLED) {
            if (refund) {
                // Primero la devolución: si Mercado Pago la rechaza, el pedido no se cancela.
                String refundId = refundMercadoPago(order);
                String refundNote = "Devolución por Mercado Pago n.º " + refundId;
                // La columna admite 500 caracteres: se recorta la nota del admin si hace falta.
                note = note == null ? refundNote
                        : note.substring(0, Math.min(note.length(), 500 - refundNote.length() - 3)) + " · " + refundNote;
            }
            restoreStock(order);
            if (order.getCouponCode() != null) {
                coupons.release(order.getCouponCode());
            }
        }

        order.recordStatus(newStatus, note);
        return toDto(order, true);
    }

    @Transactional
    public OrderResponseDTO setPaid(Long id, boolean paid) {
        Order order = getOrderForUpdate(id);
        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new IllegalArgumentException("El pedido está cancelado.");
        }
        order.setPaid(paid);
        return toDto(order, true);
    }

    // =====================================================
    // AUXILIARES
    // =====================================================

    private String refundMercadoPago(Order order) {
        if (order.getPaymentMethod() != PaymentMethod.MERCADO_PAGO
                || !Boolean.TRUE.equals(order.getPaid())
                || order.getPaymentReference() == null) {
            throw new IllegalArgumentException(
                    "Este pedido no tiene un pago de Mercado Pago para devolver.");
        }
        return mercadoPago.refund(order.getPaymentReference(), "refund-" + order.getCode());
    }

    private Order getOrderForUpdate(Long id) {
        return orderRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new OrderNotFoundException(
                        "No existe un pedido con ID " + id + "."));
    }

    private Order getOrder(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new OrderNotFoundException(
                        "No existe un pedido con ID " + id + "."));
    }

    /** El porcentaje de "Datos del negocio" sobre los productos (sin envío), en pesos enteros. */
    BigDecimal transferDiscount(BigDecimal products) {
        int percent = storeInfo.current().getTransferDiscountPercent();
        return products.multiply(BigDecimal.valueOf(percent))
                .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
    }

    private void validateShippingData(CreateOrderRequest request) {
        if (request.getShippingMethod() == ShippingMethod.PICKUP) {
            return;
        }
        if (isBlank(request.getShippingAddress()) || isBlank(request.getShippingCity())) {
            throw new IllegalArgumentException(
                    "La dirección y la ciudad son obligatorias para el envío.");
        }
    }

    private void validateItemShape(OrderItemRequest item) {
        boolean hasProduct = item.getProductId() != null;
        boolean hasComponents = item.getComponents() != null && !item.getComponents().isEmpty();

        if (hasProduct == hasComponents) {
            throw new IllegalArgumentException(
                    "Cada línea debe ser un producto o una mezcla personalizada.");
        }
    }

    private void ensureActive(Product product) {
        if (!Boolean.TRUE.equals(product.getActive())) {
            throw new IllegalArgumentException(
                    product.getName() + " no está disponible en este momento.");
        }
    }

    private CustomMix buildCustomMix(
            List<MixComponentRequest> components,
            Map<Long, Product> products,
            User user) {

        Set<Long> seen = new HashSet<>();
        int totalGrams = 0;
        BigDecimal totalPrice = BigDecimal.ZERO;
        CustomMix mix = CustomMix.builder().user(user).build();
        List<MixRules.Part> parts = new ArrayList<>();

        for (MixComponentRequest request : components) {
            if (!seen.add(request.getProductId())) {
                throw new IllegalArgumentException(
                        "Una mezcla no puede repetir el mismo ingrediente.");
            }

            Product product = products.get(request.getProductId());
            ensureActive(product);

            // Solo productos a granel marcados como ingrediente de "Armá tu mix".
            if (!product.isMixIngredient()) {
                throw new IllegalArgumentException(
                        product.getName() + " no puede usarse como ingrediente de una mezcla.");
            }

            totalGrams += request.getGrams();
            parts.add(new MixRules.Part(product, request.getGrams()));
            // El precio del producto es por cada 100 g.
            totalPrice = totalPrice.add(product.getPrice()
                    .multiply(BigDecimal.valueOf(request.getGrams()))
                    .divide(GRAMS_PER_PRICE_UNIT, 2, RoundingMode.HALF_UP));

            mix.addComponent(CustomMixComponent.builder()
                    .product(product)
                    .grams(request.getGrams())
                    .build());
        }

        if (totalGrams > MAX_MIX_GRAMS) {
            throw new IllegalArgumentException(
                    "Una mezcla puede pesar como máximo " + MAX_MIX_GRAMS
                            + " g. Peso recibido: " + totalGrams + " g.");
        }
        MixRules.validate(parts);

        mix.setTotalGrams(totalGrams);
        mix.setTotalPrice(totalPrice);
        return mix;
    }

    /** Null si a algún ingrediente le falta el costo. */
    private static BigDecimal mixCost(CustomMix mix) {
        BigDecimal total = BigDecimal.ZERO;
        for (CustomMixComponent component : mix.getComponents()) {
            BigDecimal cost = component.getProduct().costOf(component.getGrams());
            if (cost == null) {
                return null;
            }
            total = total.add(cost);
        }
        return total.add(mixPackaging(mix));
    }

    /** La mezcla usa la bolsa más chica de sus ingredientes en la que entra; si difieren, la más cara. */
    private static BigDecimal mixPackaging(CustomMix mix) {
        return mix.getComponents().stream()
                .flatMap(component -> component.getProduct().getPacks().stream())
                .filter(pack -> pack.getPackagingCost() != null && pack.getGrams() >= mix.getTotalGrams())
                .min(Comparator.comparing(ProductPack::getGrams)
                        .thenComparing(ProductPack::getPackagingCost, Comparator.reverseOrder()))
                .map(ProductPack::getPackagingCost)
                .orElse(BigDecimal.ZERO);
    }

    /** Devuelve al stock lo que el pedido había descontado. */
    private void restoreStock(Order order) {
        // Se bloquean antes de leerlos: si no, se sumaría sobre un stock viejo y se pisaría una venta simultánea.
        Set<Long> productIds = new HashSet<>();
        for (OrderItem item : order.getItems()) {
            if (item.getProduct() != null) {
                productIds.add(item.getProduct().getId());
            } else if (item.getCustomMix() != null) {
                item.getCustomMix().getComponents().forEach(c -> productIds.add(c.getProduct().getId()));
            }
        }
        if (productIds.isEmpty()) {
            return;
        }
        List<Product> products = productRepository.findAllByIdForUpdate(productIds);

        Map<Long, Integer> toRestore = new HashMap<>();
        for (OrderItem item : order.getItems()) {
            if (item.getProduct() != null) {
                int perUnit = item.getPackGrams() != null
                        ? item.getPackGrams()
                        : stockPerUnit(item.getProduct());
                toRestore.merge(
                        item.getProduct().getId(),
                        perUnit * item.getQuantity(),
                        Integer::sum);
            } else if (item.getCustomMix() != null) {
                for (CustomMixComponent component : item.getCustomMix().getComponents()) {
                    toRestore.merge(
                            component.getProduct().getId(),
                            component.getGrams() * item.getQuantity(),
                            Integer::sum);
                }
            }
        }

        for (Product product : products) {
            int before = product.getStock();
            product.setStock(before + toRestore.get(product.getId()));
            stockHistory.record(product, before, "Pedido " + order.getCode() + " cancelado");
        }
    }

    /** Cuánto stock consume una unidad vendida: 100 g si es a granel, 1 si no. */
    private static int stockPerUnit(Product product) {
        return "GRAMS".equals(product.getStockUnit()) ? GRAMS_PER_UNIT : 1;
    }

    private Optional<User> currentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken) {
            return Optional.empty();
        }
        return userRepository.findByEmailIgnoreCase(auth.getName());
    }

    private String generateUniqueCode() {
        String code;
        do {
            StringBuilder sb = new StringBuilder("EG-");
            for (int i = 0; i < CODE_LENGTH; i++) {
                sb.append(CODE_ALPHABET.charAt(random.nextInt(CODE_ALPHABET.length())));
            }
            code = sb.toString();
        } while (orderRepository.existsByCode(code));
        return code;
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private static String trimToNull(String value) {
        return isBlank(value) ? null : value.trim();
    }

    private OrderResponseDTO toDto(Order order, boolean includeContact) {
        // includeContact no alcanza: también es true para quien acaba de comprar.
        boolean admin = CurrentUser.isAdmin();
        List<OrderResponseDTO.Item> items = order.getItems().stream()
                .map(item -> new OrderResponseDTO.Item(
                        item.getProduct() != null ? item.getProduct().getId() : null,
                        item.getName(),
                        item.getQuantity(),
                        item.getUnitPrice(),
                        admin ? item.getUnitCost() : null,
                        item.getSubtotal(),
                        item.getCustomMix() == null
                                ? List.of()
                                : item.getCustomMix().getComponents().stream()
                                        .map(c -> new OrderResponseDTO.Component(
                                                c.getProduct().getId(),
                                                c.getProduct().getName(),
                                                c.getGrams()))
                                        .toList()))
                .toList();

        List<OrderResponseDTO.StatusChange> history = order.getStatusHistory().stream()
                .map(h -> new OrderResponseDTO.StatusChange(h.getStatus(), h.getNote(), h.getChangedAt()))
                .toList();

        List<OrderStatus> next = includeContact
                ? order.nextStatuses().stream().sorted().toList()
                : List.of();

        return new OrderResponseDTO(
                order.getId(),
                order.getCode(),
                order.getStatus(),
                next,
                order.getCustomerName(),
                includeContact ? order.getCustomerPhone() : null,
                includeContact ? order.getCustomerEmail() : null,
                includeContact ? order.getShippingAddress() : null,
                order.getShippingCity(),
                includeContact ? order.getNotes() : null,
                order.getShippingMethod(),
                order.getShippingCost(),
                order.getPaymentMethod(),
                order.getPaid(),
                includeContact ? order.getPaymentReference() : null,
                admin ? order.getPaymentAlert() : null,
                order.getSubtotal(),
                order.getCouponCode(),
                order.getDiscount(),
                order.getPaymentDiscount(),
                order.getTotal(),
                Boolean.TRUE.equals(order.getOffWeb()),
                order.getCreatedAt(),
                order.getUpdatedAt(),
                items,
                history);
    }
}
