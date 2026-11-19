package com.easyticket.service;

import java.util.Locale;

import com.easyticket.dto.RegisterRequest;
import com.easyticket.entity.User;
import com.easyticket.enums.UserRole;
import com.easyticket.exception.ApiException;
import com.easyticket.repository.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    public static final String DUPLICATE_EMAIL = "An account with this email already exists";

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository users, PasswordEncoder passwordEncoder) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public User register(RegisterRequest request) {
        if (request.role() == UserRole.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "ADMIN accounts cannot be created through public registration");
        }
        return create(request.fullName(), request.email(), request.password(), request.role());
    }

    @Transactional
    public User createAdmin(String fullName, String email, String rawPassword) {
        return create(fullName, email, rawPassword, UserRole.ADMIN);
    }

    @Transactional(readOnly = true)
    public User requireByEmail(String email) {
        return users.findByEmail(normalizeEmail(email))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Email or password is incorrect"));
    }

    @Transactional(readOnly = true)
    public User requireById(Long id) {
        return users.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Authentication required"));
    }

    public static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private User create(String fullName, String email, String rawPassword, UserRole role) {
        String normalized = normalizeEmail(email);
        if (users.existsByEmail(normalized)) {
            throw new ApiException(HttpStatus.CONFLICT, DUPLICATE_EMAIL);
        }
        User user = new User();
        user.setFullName(fullName.trim());
        user.setEmail(normalized);
        user.setPassword(passwordEncoder.encode(rawPassword));
        user.setRole(role);
        user.setEnabled(true);
        try {
            return users.saveAndFlush(user);
        } catch (DataIntegrityViolationException ex) {
            throw new ApiException(HttpStatus.CONFLICT, DUPLICATE_EMAIL);
        }
    }
}
