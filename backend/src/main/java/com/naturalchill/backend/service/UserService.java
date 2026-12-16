package com.naturalchill.backend.service;

import org.springframework.data.domain.Sort;
import com.naturalchill.backend.dto.UserRequestDTO;
import com.naturalchill.backend.dto.UserResponseDTO;
import com.naturalchill.backend.entity.User;
import com.naturalchill.backend.exception.EmailAlreadyExistsException;
import com.naturalchill.backend.exception.UserNotFoundException;
import com.naturalchill.backend.mapper.UserMapper;
import com.naturalchill.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncouder;

    public UserService(
            UserRepository userRepository,
            UserMapper userMapper,
            PasswordEncoder passwordEncouder
    ) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
        this.passwordEncouder = passwordEncouder;
    }

    @Transactional(readOnly = true)
    public List<UserResponseDTO> findAll() {
        return userRepository.findAll(Sort.by("id"))
                .stream()
                .map(userMapper::toResponseDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public UserResponseDTO findById(Long id) {
        User user = findEntityById(id);

        return userMapper.toResponseDTO(user);
    }

    @Transactional
    public UserResponseDTO create(UserRequestDTO request) {
        String normalizedEmail = request
                .getEmail()
                .trim()
                .toLowerCase();

        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new EmailAlreadyExistsException(normalizedEmail);
        }

        User user = userMapper.toEntity(request);

        user.setPassword(
            passwordEncouder.encode(request.getPassword())
        );

        User savedUser = userRepository.save(user);

        return userMapper.toResponseDTO(savedUser);
    }

    @Transactional
    public UserResponseDTO update(
            Long id,
            UserRequestDTO request
    ) {
        User user = findEntityById(id);

        String normalizedEmail = request
                .getEmail()
                .trim()
                .toLowerCase();

        userRepository.findByEmailIgnoreCase(normalizedEmail)
                .filter(foundUser ->
                        !foundUser.getId().equals(id)
                )
                .ifPresent(foundUser -> {
                    throw new EmailAlreadyExistsException(normalizedEmail);
                });

        userMapper.updateEntity(user, request);

        if(request.getPassword() !=null && !request.getPassword().isBlank()) {
            user.setPassword(
                passwordEncouder.encode(request.getPassword())
            );
        }

        User updatedUser = userRepository.save(user);

        return userMapper.toResponseDTO(updatedUser);
    }

    @Transactional
    public void deactivate(Long id) {
        User user = findEntityById(id);

        user.setActive(false);

        userRepository.save(user);
    }

    @Transactional
    public UserResponseDTO activate(Long id) {
        User user = findEntityById(id);

        user.setActive(true);

        User updatedUser = userRepository.save(user);

        return userMapper.toResponseDTO(updatedUser);
    }

    private User findEntityById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() ->
                        new UserNotFoundException(id)
                );
    }
}