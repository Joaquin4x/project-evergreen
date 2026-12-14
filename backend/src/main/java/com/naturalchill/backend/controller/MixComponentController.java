package com.naturalchill.backend.controller;

import com.naturalchill.backend.dto.ProduceMixRequest;
import com.naturalchill.backend.entity.MixComponent;
import com.naturalchill.backend.service.MixComponentService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/mixes")
@CrossOrigin(origins = "http://localhost:5173")
public class MixComponentController {

        private final MixComponentService mixComponentService;

        public MixComponentController(MixComponentService mixComponentService) {
                this.mixComponentService = mixComponentService;
        }

        @GetMapping("/{mixProductId}/components")
        public ResponseEntity<List<MixComponent>> getComponents(
                        @PathVariable Long mixProductId) {

                return ResponseEntity.ok(
                                mixComponentService.getComponentsByMix(mixProductId));
        }

        @GetMapping("/{mixProductId}/capacity")
        public ResponseEntity<Map<String, Object>> getCapacity(
                        @PathVariable Long mixProductId) {

                int capacity = mixComponentService.calculateMixCapacity(mixProductId);

                return ResponseEntity.ok(
                                Map.of(
                                                "mixId", mixProductId,
                                                "capacity", capacity));
        }

        @PostMapping("/{mixProductId}/produce")
        public ResponseEntity<Map<String, Object>> produceMix(
                        @PathVariable Long mixProductId,
                        @Valid @RequestBody ProduceMixRequest request) {

                mixComponentService.produceMix(
                                mixProductId,
                                request.getQuantity());

                return ResponseEntity.ok(
                                Map.of(
                                                "message", "Mix fabricado correctamente",
                                                "mixId", mixProductId,
                                                "quantity", request.getQuantity()));
        }
}