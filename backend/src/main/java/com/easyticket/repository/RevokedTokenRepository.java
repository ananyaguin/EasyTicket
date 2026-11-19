package com.easyticket.repository;

import java.time.Instant;

import com.easyticket.entity.RevokedToken;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RevokedTokenRepository extends JpaRepository<RevokedToken, Long> {

    boolean existsByTokenId(String tokenId);

    void deleteByExpiresAtBefore(Instant cutoff);
}
