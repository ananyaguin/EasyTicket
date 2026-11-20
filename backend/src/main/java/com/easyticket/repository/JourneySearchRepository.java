package com.easyticket.repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import com.easyticket.entity.JourneySearch;
import com.easyticket.enums.SearchStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface JourneySearchRepository extends JpaRepository<JourneySearch, Long> {

    List<JourneySearch> findBySeekerIdOrderByCreatedAtDesc(Long seekerId);

    Optional<JourneySearch> findByIdAndSeekerId(Long id, Long seekerId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
            update JourneySearch search
            set search.status = :expired, search.updatedAt = :now
            where search.status = :active and search.journeyDate < :today
            """)
    int expireActiveBefore(
            @Param("expired") SearchStatus expired,
            @Param("active") SearchStatus active,
            @Param("today") LocalDate today,
            @Param("now") LocalDateTime now
    );
}
