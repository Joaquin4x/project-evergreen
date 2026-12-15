package com.naturalchill.backend.payment;

import com.naturalchill.backend.dto.OrderResponseDTO;
import com.naturalchill.backend.service.OrderService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
public class MercadoPagoController {

    private static final Logger log = LoggerFactory.getLogger(MercadoPagoController.class);

    private final MercadoPagoService mercadoPagoService;
    private final OrderService orderService;

    public MercadoPagoController(MercadoPagoService mercadoPagoService, OrderService orderService) {
        this.mercadoPagoService = mercadoPagoService;
        this.orderService = orderService;
    }

    /** Público: link de pago del pedido (el código funciona como en el seguimiento). */
    @PostMapping("/api/orders/track/{code}/mercadopago")
    public Map<String, String> createCheckout(@PathVariable String code) {
        return Map.of("url", mercadoPagoService.createCheckoutUrl(code));
    }

    /** Público: al volver de Mercado Pago se verifica el pago y se devuelve el pedido actualizado. */
    @PostMapping("/api/orders/track/{code}/mercadopago/confirm")
    public OrderResponseDTO confirm(@PathVariable String code,
                                    @RequestBody(required = false) ConfirmRequest request) {
        mercadoPagoService.confirmFromReturn(code, request == null ? null : request.paymentId());
        return orderService.track(code);
    }

    /**
     * Aviso de Mercado Pago. Llega como ?type=payment&data.id=123 (webhook) o
     * ?topic=payment&id=123 (IPN), a veces también en el cuerpo. Siempre responde 200
     * para que no reintente; el pago se verifica consultándolo en la API.
     */
    @PostMapping("/api/payments/mercadopago/webhook")
    public ResponseEntity<Void> webhook(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String topic,
            @RequestParam(name = "data.id", required = false) String dataId,
            @RequestParam(required = false) String id,
            @RequestBody(required = false) Map<String, Object> body) {
        String kind = type != null ? type : topic;
        String paymentId = dataId != null ? dataId : id;
        if (body != null) {
            if (kind == null && body.get("type") instanceof String bodyType) {
                kind = bodyType;
            }
            if (paymentId == null && body.get("data") instanceof Map<?, ?> data && data.get("id") != null) {
                paymentId = String.valueOf(data.get("id"));
            }
        }
        if ("payment".equals(kind)) {
            try {
                mercadoPagoService.handleNotification(paymentId);
            } catch (RuntimeException e) {
                log.error("No se pudo procesar el aviso del pago {}", paymentId, e);
                return ResponseEntity.internalServerError().build(); // Mercado Pago reintenta
            }
        }
        return ResponseEntity.ok().build();
    }

    public record ConfirmRequest(String paymentId) {
    }
}
