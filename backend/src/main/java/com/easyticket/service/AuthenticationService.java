package com.easyticket.service;

import com.easyticket.dto.AuthResponse;
import com.easyticket.dto.LoginRequest;
import com.easyticket.dto.RegisterRequest;
import com.easyticket.dto.UserResponse;
import com.easyticket.entity.User;
import com.easyticket.exception.ApiException;
import com.easyticket.security.AuthToken;
import com.easyticket.security.JwtService;
import com.easyticket.security.SignedToken;
import com.easyticket.security.UserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthenticationService {

    private final UserService userService;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RevocationService revocationService;

    public AuthenticationService(
            UserService userService,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            RevocationService revocationService
    ) {
        this.userService = userService;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.revocationService = revocationService;
    }

    public AuthResponse register(RegisterRequest request) {
        return tokenFor(userService.register(request));
    }

    public AuthResponse login(LoginRequest request) {
        User user = userService.requireByEmail(request.email());
        if (!user.isEnabled() || !passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Email or password is incorrect");
        }
        return tokenFor(user);
    }

    public UserResponse currentUser(Authentication authentication) {
        UserPrincipal principal = principal(authentication);
        return UserResponse.from(userService.requireById(principal.id()));
    }

    public void logout(Authentication authentication) {
        if (authentication == null || !(authentication.getDetails() instanceof AuthToken token)) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        revocationService.revoke(token.id(), token.expiresAt());
    }

    private AuthResponse tokenFor(User user) {
        SignedToken token = jwtService.issue(user);
        return new AuthResponse(token.value(), token.expiresAt(), UserResponse.from(user));
    }

    private static UserPrincipal principal(Authentication authentication) {
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return principal;
    }
}
