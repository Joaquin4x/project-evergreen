package com.naturalchill.backend.controller;

import com.naturalchill.backend.entity.StoreInfo;
import com.naturalchill.backend.repository.StoreInfoRepository;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/store")
public class StoreInfoController {

    private final StoreInfoRepository info;

    public StoreInfoController(StoreInfoRepository info) {
        this.info = info;
    }

    @GetMapping
    public StoreInfo get() {
        return info.current();
    }

    /** Solo admin (protegido en SecurityConfig). */
    @PutMapping
    public StoreInfo update(@Valid @RequestBody StoreInfo request) {
        return info.save(request);
    }
}
