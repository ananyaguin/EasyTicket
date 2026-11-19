package com.easyticket.security;

import java.time.Instant;

public record AuthToken(String id, Instant expiresAt) {
}
