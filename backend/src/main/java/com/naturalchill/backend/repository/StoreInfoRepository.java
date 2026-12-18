package com.naturalchill.backend.repository;

import com.naturalchill.backend.entity.StoreInfo;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StoreInfoRepository extends JpaRepository<StoreInfo, Long> {

    /** Los datos guardados, o los iniciales si nunca se cambiaron. */
    default StoreInfo current() {
        return findById(StoreInfo.ID).orElseGet(StoreInfo::new);
    }
}
