package com.easyticket.repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import com.easyticket.entity.CancellationIntention;
import com.easyticket.enums.IntentionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CancellationIntentionRepository extends JpaRepository<CancellationIntention, Long> {

    List<CancellationIntention> findByContributorIdOrderByCreatedAtDesc(Long contributorId);

    Optional<CancellationIntention> findByIdAndContributorId(Long id, Long contributorId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
            update CancellationIntention intention
            set intention.status = :expired, intention.updatedAt = :now
            where intention.status = :active and intention.journeyDate < :today
            """)
    int expireActiveBefore(
            @Param("expired") IntentionStatus expired,
            @Param("active") IntentionStatus active,
            @Param("today") LocalDate today,
            @Param("now") LocalDateTime now
    );
}
