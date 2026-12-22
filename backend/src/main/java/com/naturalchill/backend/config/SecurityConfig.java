package com.naturalchill.backend.config;

import com.naturalchill.backend.security.CustomUserDetailsService;
import com.naturalchill.backend.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfigurationSource;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

        private final JwtAuthenticationFilter jwtAuthenticationFilter;
        private final CustomUserDetailsService userDetailsService;
        private final CorsConfigurationSource corsConfigurationSource;

        public SecurityConfig(
                        JwtAuthenticationFilter jwtAuthenticationFilter,
                        CustomUserDetailsService userDetailsService,
                        CorsConfigurationSource corsConfigurationSource) {

                this.jwtAuthenticationFilter = jwtAuthenticationFilter;
                this.userDetailsService = userDetailsService;
                this.corsConfigurationSource = corsConfigurationSource;
        }

        @Bean
        public PasswordEncoder passwordEncoder() {
                return new BCryptPasswordEncoder();
        }

        @Bean
        public AuthenticationProvider authenticationProvider() {
                DaoAuthenticationProvider provider = new DaoAuthenticationProvider(
                                userDetailsService);

                provider.setPasswordEncoder(passwordEncoder());

                return provider;
        }

        @Bean
        public AuthenticationManager authenticationManager(
                        AuthenticationConfiguration configuration) throws Exception {
                return configuration.getAuthenticationManager();
        }

        @Bean
        public SecurityFilterChain securityFilterChain(
                        HttpSecurity http) throws Exception {

                return http
                                .csrf(csrf -> csrf.disable())
                                .cors(cors -> cors.configurationSource(corsConfigurationSource))
                                .sessionManagement(session -> session.sessionCreationPolicy(
                                                SessionCreationPolicy.STATELESS))
                                .authenticationProvider(authenticationProvider())
                                .exceptionHandling(ex -> ex.authenticationEntryPoint(
                                                new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                                .authorizeHttpRequests(auth -> auth

                                                // Autenticación pública
                                                .requestMatchers(HttpMethod.POST,
                                                                "/api/auth/login",
                                                                "/api/auth/register",
                                                                "/api/auth/forgot-password",
                                                                "/api/auth/reset-password")
                                                .permitAll()

                                                // Pedidos: el checkout y el seguimiento por código son públicos
                                                .requestMatchers(HttpMethod.POST, "/api/orders")
                                                .permitAll()
                                                .requestMatchers(HttpMethod.GET, "/api/orders/track/**")
                                                .permitAll()
                                                // Mercado Pago: link de pago y verificación por código, y avisos de MP
                                                .requestMatchers(HttpMethod.POST,
                                                                "/api/orders/track/*/mercadopago",
                                                                "/api/orders/track/*/mercadopago/confirm",
                                                                "/api/payments/mercadopago/webhook")
                                                .permitAll()

                                                // Cupones: el checkout solo puede consultar un código
                                                .requestMatchers(HttpMethod.POST, "/api/coupons/check")
                                                .permitAll()

                                                // Datos internos del negocio: solo admin
                                                .requestMatchers(HttpMethod.GET, "/api/products/low-stock")
                                                .hasRole("ADMIN")

                                                // Catálogo: lectura pública
                                                .requestMatchers(HttpMethod.GET,
                                                                "/api/products/**",
                                                                "/api/categories/**",
                                                                "/api/images/**",
                                                                "/api/shipping",
                                                                "/api/store")
                                                .permitAll()

                                                // Escrituras de catálogo, fabricación y usuarios: solo admin
                                                .requestMatchers(
                                                                "/api/products/**",
                                                                "/api/categories/**",
                                                                "/api/images/**",
                                                                "/api/mixes/**",
                                                                "/api/coupons/**",
                                                                "/api/shipping",
                                                                "/api/store",
                                                                "/api/orders/**",
                                                                "/api/users/**",
                                                                "/api/stock-movements")
                                                .hasRole("ADMIN")

                                                .anyRequest().authenticated())
                                .addFilterBefore(
                                                jwtAuthenticationFilter,
                                                UsernamePasswordAuthenticationFilter.class)
                                .build();
        }
}