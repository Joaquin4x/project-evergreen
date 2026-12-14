package com.naturalchill.backend.config;

import com.naturalchill.backend.entity.User;
import com.naturalchill.backend.entity.UserRole;
import com.naturalchill.backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Crea el primer administrador al arrancar si todavía no existe ninguno.
 * Se activa solo cuando app.admin.email y app.admin.password están definidos
 * (variables de entorno ADMIN_EMAIL / ADMIN_PASSWORD o application-local.properties).
 * Si el email ya existe como cliente, lo promueve a ADMIN sin tocar su contraseña.
 */
@Component
public class AdminBootstrap implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrap.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;

    public AdminBootstrap(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.email:}") String adminEmail,
            @Value("${app.admin.password:}") String adminPassword
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail.trim().toLowerCase();
        this.adminPassword = adminPassword;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.existsByRole(UserRole.ADMIN)) {
            return;
        }

        if (adminEmail.isBlank() || adminPassword.isBlank()) {
            log.warn("No hay ningún usuario ADMIN. Definí ADMIN_EMAIL y ADMIN_PASSWORD para crear el primero.");
            return;
        }

        userRepository.findByEmailIgnoreCase(adminEmail).ifPresentOrElse(
                user -> {
                    user.setRole(UserRole.ADMIN);
                    user.setActive(true);
                    userRepository.save(user);
                    log.info("Usuario {} promovido a ADMIN.", adminEmail);
                },
                () -> {
                    userRepository.save(User.builder()
                            .firstName("Admin")
                            .lastName("Natural Chill")
                            .email(adminEmail)
                            .password(passwordEncoder.encode(adminPassword))
                            .role(UserRole.ADMIN)
                            .active(true)
                            .build());
                    log.info("Usuario ADMIN {} creado.", adminEmail);
                }
        );
    }
}
