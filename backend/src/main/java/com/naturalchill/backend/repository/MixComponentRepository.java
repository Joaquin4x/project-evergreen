package com.naturalchill.backend.repository;

import com.naturalchill.backend.entity.MixComponent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MixComponentRepository extends JpaRepository<MixComponent, Long> {

    List<MixComponent> findByMixProductIdOrderByIdAsc(Long mixProductId);

    void deleteByMixProductId(Long mixProductId);
}