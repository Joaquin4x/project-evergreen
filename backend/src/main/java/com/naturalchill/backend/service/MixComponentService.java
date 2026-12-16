package com.naturalchill.backend.service;

import com.naturalchill.backend.dto.ProduceMixRequest;
import com.naturalchill.backend.entity.MixComponent;
import com.naturalchill.backend.entity.Product;
import com.naturalchill.backend.repository.MixComponentRepository;
import com.naturalchill.backend.repository.ProductRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MixComponentService {

    private static final int MAX_MIX_WEIGHT = 500;

    private final MixComponentRepository mixComponentRepository;
    private final ProductRepository productRepository;

    public MixComponentService(
            MixComponentRepository mixComponentRepository,
            ProductRepository productRepository) {

        this.mixComponentRepository = mixComponentRepository;
        this.productRepository = productRepository;
    }

    public List<MixComponent> getComponentsByMix(Long mixProductId) {
        return mixComponentRepository.findByMixProductIdOrderByIdAsc(mixProductId);
    }

    public int calculateTotalWeight(List<MixComponent> components) {
        return components.stream()
                .mapToInt(MixComponent::getGrams)
                .sum();
    }

    public void validateTotalWeight(List<MixComponent> components) {

        int totalWeight = calculateTotalWeight(components);

        if (totalWeight > MAX_MIX_WEIGHT) {
            throw new IllegalArgumentException(
                    "El peso máximo de un mix es de " +
                            MAX_MIX_WEIGHT +
                            " gramos. Peso recibido: " +
                            totalWeight +
                            " gramos.");
        }
    }

    public int calculateMixCapacity(Long mixProductId) {

        List<MixComponent> components = mixComponentRepository.findByMixProductIdOrderByIdAsc(mixProductId);

        if (components.isEmpty()) {
            return 0;
        }

        validateTotalWeight(components);

        int capacity = Integer.MAX_VALUE;

        for (MixComponent component : components) {

            Product ingredient = component.getProduct();

            int stock = ingredient.getStock();
            int gramsRequired = component.getGrams();

            int possibleMixes = stock / gramsRequired;

            capacity = Math.min(capacity, possibleMixes);
        }

        return capacity;
    }

    @Transactional
    public void produceMix(Long mixProductId, Integer quantity) {

        if (quantity == null || quantity < 1) {
            throw new IllegalArgumentException(
                    "La cantidad debe ser al menos 1.");
        }

        Product mix = productRepository.findById(mixProductId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "No se encontró el mix con ID: " + mixProductId));

        if (!"MIX".equals(mix.getProductType())) {
            throw new IllegalArgumentException(
                    "El producto indicado no es un mix.");
        }

        List<MixComponent> components = mixComponentRepository.findByMixProductIdOrderByIdAsc(mixProductId);

        if (components.isEmpty()) {
            throw new IllegalArgumentException(
                    "El mix no tiene ingredientes configurados.");
        }

        validateTotalWeight(components);
        
        int capacity = calculateMixCapacity(mixProductId);

        if (quantity > capacity) {
            throw new IllegalArgumentException(
                    "No puedes fabricar " + quantity +
                            " unidades. Capacidad disponible: " + capacity + ".");
        }
        // Verificar stock antes de modificar cualquier cosa
        for (MixComponent component : components) {

            Product ingredient = component.getProduct();

            int requiredGrams = component.getGrams() * quantity;

            if (ingredient.getStock() < requiredGrams) {
                throw new IllegalArgumentException(
                        "Stock insuficiente de " +
                                ingredient.getName() +
                                ". Disponible: " +
                                ingredient.getStock() +
                                " g. Necesario: " +
                                requiredGrams +
                                " g.");
            }
        }

        // Descontar ingredientes
        for (MixComponent component : components) {

            Product ingredient = component.getProduct();

            int requiredGrams = component.getGrams() * quantity;

            ingredient.setStock(
                    ingredient.getStock() - requiredGrams);

            productRepository.save(ingredient);
        }

        // Aumentar stock del mix
        mix.setStock(mix.getStock() + quantity);

        productRepository.save(mix);
    }
}