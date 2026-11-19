package com.easyticket.security;

import java.io.IOException;
import java.util.Date;
import java.util.List;

import com.easyticket.entity.User;
import com.easyticket.repository.UserRepository;
import com.easyticket.service.RevocationService;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    public static final String AUTH_REQUIRED = "Authentication required";

    private final JwtService jwtService;
    private final UserRepository users;
    private final RevocationService revocationService;
    private final AuthErrorWriter errors;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            UserRepository users,
            RevocationService revocationService,
            AuthErrorWriter errors
    ) {
        this.jwtService = jwtService;
        this.users = users;
        this.revocationService = revocationService;
        this.errors = errors;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header == null || header.isBlank()) {
            chain.doFilter(request, response);
            return;
        }
        if (!header.regionMatches(true, 0, "Bearer ", 0, 7)) {
            errors.write(response, HttpStatus.UNAUTHORIZED, AUTH_REQUIRED);
            return;
        }
        String token = header.substring(7).trim();
        if (token.isEmpty()) {
            errors.write(response, HttpStatus.UNAUTHORIZED, AUTH_REQUIRED);
            return;
        }
        try {
            Claims claims = jwtService.parse(token);
            String tokenId = claims.getId();
            if (tokenId == null || revocationService.isRevoked(tokenId)) {
                errors.write(response, HttpStatus.UNAUTHORIZED, AUTH_REQUIRED);
                return;
            }
            Long userId = Long.valueOf(claims.getSubject());
            User user = users.findById(userId).filter(User::isEnabled).orElse(null);
            if (user == null) {
                errors.write(response, HttpStatus.UNAUTHORIZED, AUTH_REQUIRED);
                return;
            }
            Date expiration = claims.getExpiration();
            UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                    new UserPrincipal(user.getId(), user.getEmail(), user.getRole()),
                    null,
                    List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()))
            );
            authentication.setDetails(new AuthToken(tokenId, expiration.toInstant()));
            SecurityContextHolder.getContext().setAuthentication(authentication);
            chain.doFilter(request, response);
        } catch (JwtException | IllegalArgumentException ex) {
            SecurityContextHolder.clearContext();
            errors.write(response, HttpStatus.UNAUTHORIZED, AUTH_REQUIRED);
        }
    }
}
