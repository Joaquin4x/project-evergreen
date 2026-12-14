package com.naturalchill.backend.repository;

import com.naturalchill.backend.entity.CustomMixComponent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CustomMixComponentRepository
        extends JpaRepository<CustomMixComponent, Long> {

    List<CustomMixComponent> findByCustomMixId(Long customMixId);

    void deleteByCustomMixId(Long customMixId);
}