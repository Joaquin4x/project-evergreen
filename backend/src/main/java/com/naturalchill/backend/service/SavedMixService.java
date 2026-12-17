package com.naturalchill.backend.service;

import com.naturalchill.backend.dto.MixComponentRequest;
import com.naturalchill.backend.dto.SavedMixDTO;
import com.naturalchill.backend.dto.SavedMixRequest;
import com.naturalchill.backend.entity.Product;
import com.naturalchill.backend.entity.SavedMix;
import com.naturalchill.backend.entity.SavedMixItem;
import com.naturalchill.backend.entity.User;
import com.naturalchill.backend.exception.UserNotFoundException;
import com.naturalchill.backend.repository.ProductRepository;
import com.naturalchill.backend.repository.SavedMixRepository;
import com.naturalchill.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

/** Mixes guardados en la cuenta del cliente. Se validan al guardar; el precio y el stock se revisan al comprar. */
@Service
public class SavedMixService {

    static final int MAX_SAVED_MIXES = 20;

    private final SavedMixRepository savedMixRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public SavedMixService(
            SavedMixRepository savedMixRepository,
            UserRepository userRepository,
            ProductRepository productRepository) {
        this.savedMixRepository = savedMixRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<SavedMixDTO> list(String email) {
        return savedMixRepository.findByUserIdOrderByIdDesc(user(email).getId())
                .stream().map(SavedMixService::toDto).toList();
    }

    @Transactional
    public SavedMixDTO create(String email, SavedMixRequest request) {
        User user = user(email);
        if (savedMixRepository.countByUserId(user.getId()) >= MAX_SAVED_MIXES) {
            throw new IllegalArgumentException(
                    "Podés guardar hasta " + MAX_SAVED_MIXES + " mixes. Borrá alguno para guardar otro.");
        }

        Map<Long, Product> products = productRepository
                .findAllById(request.getComponents().stream().map(MixComponentRequest::getProductId).toList())
                .stream().collect(Collectors.toMap(Product::getId, Function.identity()));

        List<MixRules.Part> parts = new ArrayList<>();
        Set<Long> seen = new HashSet<>();
        int totalGrams = 0;
        SavedMix mix = SavedMix.builder().user(user).name(request.getName().trim()).build();
        for (MixComponentRequest component : request.getComponents()) {
            if (!seen.add(component.getProductId())) {
                throw new IllegalArgumentException("Un mix no puede repetir el mismo ingrediente.");
            }
            Product product = products.get(component.getProductId());
            if (product == null || !Boolean.TRUE.equals(product.getActive()) || !product.isMixIngredient()) {
                throw new IllegalArgumentException("Uno de los ingredientes ya no está disponible para mixes.");
            }
            totalGrams += component.getGrams();
            parts.add(new MixRules.Part(product, component.getGrams()));
            mix.getItems().add(new SavedMixItem(product.getId(), component.getGrams()));
        }
        if (totalGrams > OrderService.MAX_MIX_GRAMS) {
            throw new IllegalArgumentException(
                    "Un mix puede pesar como máximo " + OrderService.MAX_MIX_GRAMS + " g.");
        }
        MixRules.validate(parts);

        return toDto(savedMixRepository.save(mix));
    }

    @Transactional
    public void delete(String email, Long id) {
        SavedMix mix = savedMixRepository.findByIdAndUserId(id, user(email).getId())
                .orElseThrow(() -> new IllegalArgumentException("No encontramos ese mix en tu cuenta."));
        savedMixRepository.delete(mix);
    }

    private User user(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new UserNotFoundException(email));
    }

    private static SavedMixDTO toDto(SavedMix mix) {
        return new SavedMixDTO(mix.getId(), mix.getName(), mix.getCreatedAt(),
                mix.getItems().stream()
                        .map(item -> new SavedMixDTO.Component(item.getProductId(), item.getGrams()))
                        .toList());
    }
}
