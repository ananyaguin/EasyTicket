package com.easyticket.service;

import java.time.Instant;

import com.easyticket.entity.RevokedToken;
import com.easyticket.repository.RevokedTokenRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RevocationService {

    private final RevokedTokenRepository revokedTokens;

    public RevocationService(RevokedTokenRepository revokedTokens) {
        this.revokedTokens = revokedTokens;
    }

    @Transactional
    public void revoke(String tokenId, Instant expiresAt) {
        if (revokedTokens.existsByTokenId(tokenId)) {
            return;
        }
        try {
            revokedTokens.saveAndFlush(new RevokedToken(tokenId, expiresAt));
        } catch (DataIntegrityViolationException ignored) {
            // Another request revoked this token first.
        }
    }

    @Transactional(readOnly = true)
    public boolean isRevoked(String tokenId) {
        return revokedTokens.existsByTokenId(tokenId);
    }

    // ponytail: hourly sweep of expired rows; per-token TTL is enough until the table gets large
    @Scheduled(fixedDelay = 3_600_000)
    @Transactional
    public void deleteExpired() {
        revokedTokens.deleteByExpiresAtBefore(Instant.now());
    }
}
