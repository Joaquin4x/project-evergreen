package com.naturalchill.backend.repository;

import com.naturalchill.backend.entity.SavedMix;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SavedMixRepository extends JpaRepository<SavedMix, Long> {

    List<SavedMix> findByUserIdOrderByIdDesc(Long userId);

    Optional<SavedMix> findByIdAndUserId(Long id, Long userId);

    long countByUserId(Long userId);
}
