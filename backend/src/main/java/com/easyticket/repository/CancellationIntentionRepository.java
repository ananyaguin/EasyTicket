package com.easyticket.repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import com.easyticket.entity.CancellationIntention;
import com.easyticket.enums.IntentionStatus;
import com.easyticket.enums.SearchStatus;
import com.easyticket.enums.TravelClass;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CancellationIntentionRepository extends JpaRepository<CancellationIntention, Long> {

    List<CancellationIntention> findByContributorIdOrderByCreatedAtDesc(Long contributorId);

    List<CancellationIntention> findByContributorIdAndStatusAndJourneyDateGreaterThanEqualOrderByCreatedAtDesc(
            Long contributorId,
            IntentionStatus status,
            LocalDate journeyDate
    );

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

    @Query("""
            select intention.id, count(search.id)
            from CancellationIntention intention, JourneySearch search
            where intention.contributor.id = :contributorId
              and intention.status = :activeIntention
              and intention.journeyDate >= :today
              and search.status = :activeSearch
              and search.journeyDate >= :today
              and search.journeyDate = intention.journeyDate
              and search.travelClass = intention.travelClass
              and lower(trim(search.originStation)) = lower(trim(intention.originStation))
              and lower(trim(search.destinationStation)) = lower(trim(intention.destinationStation))
            group by intention.id
            """)
    List<Object[]> countActiveMatches(
            @Param("contributorId") Long contributorId,
            @Param("activeIntention") IntentionStatus activeIntention,
            @Param("activeSearch") SearchStatus activeSearch,
            @Param("today") LocalDate today
    );

    @Query("select intention.status, count(intention) from CancellationIntention intention group by intention.status")
    List<Object[]> countGroupedByStatus();

    @Query("""
            select count(intention)
            from CancellationIntention intention, JourneySearch search
            where intention.status = :activeIntention
              and search.status = :activeSearch
              and intention.journeyDate >= :today
              and search.journeyDate >= :today
              and search.journeyDate = intention.journeyDate
              and search.travelClass = intention.travelClass
              and lower(trim(search.originStation)) = lower(trim(intention.originStation))
              and lower(trim(search.destinationStation)) = lower(trim(intention.destinationStation))
            """)
    long countPotentialMatches(
            @Param("activeIntention") IntentionStatus activeIntention,
            @Param("activeSearch") SearchStatus activeSearch,
            @Param("today") LocalDate today
    );

    @Query("""
            select intention from CancellationIntention intention
            where (:status is null or intention.status = :status)
              and (
                :query is null
                or lower(intention.originStation) like lower(concat('%', :query, '%'))
                or lower(intention.destinationStation) like lower(concat('%', :query, '%'))
                or lower(intention.trainNumber) like lower(concat('%', :query, '%'))
                or lower(coalesce(intention.trainName, '')) like lower(concat('%', :query, '%'))
              )
            """)
    Page<CancellationIntention> searchForAdmin(
            @Param("status") IntentionStatus status,
            @Param("query") String query,
            Pageable pageable
    );

    @Query("""
            select intention
            from CancellationIntention intention
            where intention.status = :active
              and intention.journeyDate >= :today
              and intention.journeyDate = :journeyDate
              and intention.travelClass = :travelClass
              and lower(trim(intention.originStation)) = lower(trim(:origin))
              and lower(trim(intention.destinationStation)) = lower(trim(:destination))
            """)
    List<CancellationIntention> findActiveMatchesForSearch(
            @Param("origin") String origin,
            @Param("destination") String destination,
            @Param("journeyDate") LocalDate journeyDate,
            @Param("travelClass") TravelClass travelClass,
            @Param("active") IntentionStatus active,
            @Param("today") LocalDate today
    );
}
