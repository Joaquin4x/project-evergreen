package com.naturalchill.backend.repository;

import com.naturalchill.backend.entity.CustomMix;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CustomMixRepository extends JpaRepository<CustomMix, Long> {

    List<CustomMix> findByUserId(Long userId);
}