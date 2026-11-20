package com.easyticket.dto;

import java.time.Instant;

import com.easyticket.entity.User;
import com.easyticket.enums.UserRole;

public record AdminUserResponse(
        Long id,
        String fullName,
        String email,
        UserRole role,
        boolean enabled,
        Instant createdAt,
        Instant updatedAt
) {
    public static AdminUserResponse from(User user) {
        return new AdminUserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                user.isEnabled(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}
