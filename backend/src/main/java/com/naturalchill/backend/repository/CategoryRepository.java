package com.naturalchill.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.naturalchill.backend.entity.Category;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    long countByShowOnHomeTrue();

    long countByShowOnHomeTrueAndIdNot(Long id);
}
