        package com.naturalchill.backend.service;

import com.naturalchill.backend.dto.AuthResponseDTO;
import com.naturalchill.backend.dto.LoginRequestDTO;
import com.naturalchill.backend.dto.RegisterRequestDTO;
import com.naturalchill.backend.dto.UserResponseDTO;
import com.naturalchill.backend.entity.User;
import com.naturalchill.backend.entity.UserRole;
import com.naturalchill.backend.exception.EmailAlreadyExistsException;
import com.naturalchill.backend.exception.UserNotFoundException;
import com.naturalchill.backend.mapper.AddressMapper;
import com.naturalchill.backend.mapper.UserMapper;
import com.naturalchill.backend.repository.UserRepository;
import com.naturalchill.backend.security.CustomUserDetailsService;
import com.naturalchill.backend.security.JwtService;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService userDetailsService;
    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final UserMapper userMapper;
    private final AddressMapper addressMapper;
    private final PasswordEncoder passwordEncoder;
    private final CouponService coupons;

    public AuthService(
            AuthenticationManager authenticationManager,
            CustomUserDetailsService userDetailsService,
            UserRepository userRepository,
            JwtService jwtService,
            UserMapper userMapper,
            AddressMapper addressMapper,
            PasswordEncoder passwordEncoder,
            CouponService coupons
    ) {
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.userMapper = userMapper;
        this.addressMapper = addressMapper;
        this.passwordEncoder = passwordEncoder;
        this.coupons = coupons;
    }

    public AuthResponseDTO login(LoginRequestDTO request) {

        String email = request.getEmail()
                .trim()
                .toLowerCase();

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        email,
                        request.getPassword()
                )
        );

        UserDetails userDetails =
                userDetailsService.loadUserByUsername(email);

        User user = userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new UserNotFoundException(email)
                );

        String token = jwtService.generateToken(userDetails);

        return AuthResponseDTO.builder()
                .token(token)
                .tokenType("Bearer")
                .userId(user.getId())
                .email(user.getEmail())
                .role(user.getRole().name())
                .build();
    }

    public UserResponseDTO getAuthenticatedUser(
            Authentication authentication
    ) {
        String email = authentication.getName();

        User user = userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new UserNotFoundException(email)
                );

        return userMapper.toResponseDTO(user);
    }

    @Transactional
    public UserResponseDTO register(RegisterRequestDTO request) {

        String normalizedEmail = request.getEmail()
                .trim()
                .toLowerCase();

        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new EmailAlreadyExistsException(normalizedEmail);
        }

        User user = User.builder()
                .firstName(request.getFirstName().trim())
                .lastName(request.getLastName().trim())
                .email(normalizedEmail)
                .password(
                        passwordEncoder.encode(
                                request.getPassword()
                        )
                )
                .role(UserRole.CUSTOMER)
                .active(true)
                .address(
                        addressMapper.toEntity(
                                request.getAddress()
                        )
                )
                .build();

        User savedUser = userRepository.save(user);
        coupons.sendWelcome(savedUser.getEmail(), savedUser.getFirstName());

        return userMapper.toResponseDTO(savedUser);
    }
}