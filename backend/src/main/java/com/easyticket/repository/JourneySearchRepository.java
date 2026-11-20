package com.easyticket.repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import com.easyticket.entity.JourneySearch;
import com.easyticket.enums.IntentionStatus;
import com.easyticket.enums.SearchStatus;
import com.easyticket.enums.TravelClass;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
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

    @Query("""
            select search, intention
            from JourneySearch search, CancellationIntention intention
            where search.seeker.id = :seekerId
              and search.status = :activeSearch
              and intention.status = :activeIntention
              and search.journeyDate >= :today
              and intention.journeyDate >= :today
              and search.journeyDate = intention.journeyDate
              and search.travelClass = intention.travelClass
              and lower(trim(search.originStation)) = lower(trim(intention.originStation))
              and lower(trim(search.destinationStation)) = lower(trim(intention.destinationStation))
            order by search.createdAt desc, intention.createdAt desc
            """)
    List<Object[]> findActiveMatches(
            @Param("seekerId") Long seekerId,
            @Param("activeSearch") SearchStatus activeSearch,
            @Param("activeIntention") IntentionStatus activeIntention,
            @Param("today") LocalDate today
    );

    @Query("select search.status, count(search) from JourneySearch search group by search.status")
    List<Object[]> countGroupedByStatus();

    @Query("""
            select search from JourneySearch search
            where (:status is null or search.status = :status)
              and (
                :query is null
                or lower(search.originStation) like lower(concat('%', :query, '%'))
                or lower(search.destinationStation) like lower(concat('%', :query, '%'))
              )
            """)
    Page<JourneySearch> searchForAdmin(
            @Param("status") SearchStatus status,
            @Param("query") String query,
            Pageable pageable
    );

    @Query("""
            select search
            from JourneySearch search
            where search.status = :active
              and search.journeyDate >= :today
              and search.journeyDate = :journeyDate
              and search.travelClass = :travelClass
              and lower(trim(search.originStation)) = lower(trim(:origin))
              and lower(trim(search.destinationStation)) = lower(trim(:destination))
            """)
    List<JourneySearch> findActiveMatchesForIntention(
            @Param("origin") String origin,
            @Param("destination") String destination,
            @Param("journeyDate") LocalDate journeyDate,
            @Param("travelClass") TravelClass travelClass,
            @Param("active") SearchStatus active,
            @Param("today") LocalDate today
    );
}
