package com.easyticket.security;

import java.time.Instant;

public record SignedToken(String value, String id, Instant expiresAt) {
}
