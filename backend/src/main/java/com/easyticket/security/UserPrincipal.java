package com.easyticket.security;

import com.easyticket.enums.UserRole;

public record UserPrincipal(Long id, String email, UserRole role) {
}
