package com.naturalchill.backend.repository;

import com.naturalchill.backend.entity.User;
import com.naturalchill.backend.entity.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.List;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);

    Optional<User> findByResetTokenHash(String resetTokenHash);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByRole(UserRole role);
}
