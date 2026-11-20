package com.easyticket.service.impl;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

import com.easyticket.dto.CreateSearchRequest;
import com.easyticket.dto.SearchResponse;
import com.easyticket.entity.JourneySearch;
import com.easyticket.enums.SearchStatus;
import com.easyticket.enums.TravelClass;
import com.easyticket.exception.ApiException;
import com.easyticket.repository.JourneySearchRepository;
import com.easyticket.service.JourneySearchService;
import com.easyticket.service.NotificationService;
import com.easyticket.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class JourneySearchServiceImpl implements JourneySearchService {

    private final JourneySearchRepository searches;
    private final UserService userService;
    private final NotificationService notifications;

    public JourneySearchServiceImpl(
            JourneySearchRepository searches,
            UserService userService,
            NotificationService notifications
    ) {
        this.searches = searches;
        this.userService = userService;
        this.notifications = notifications;
    }

    @Override
    @Transactional
    public SearchResponse create(Long seekerId, CreateSearchRequest request) {
        expirePast();
        if (sameStation(request.originStation(), request.destinationStation())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Origin and destination must be different");
        }
        if (!hasLetter(request.originStation()) || !hasLetter(request.destinationStation())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Enter a valid station name");
        }
        TravelClass travelClass = TravelClass.from(request.travelClass());
        if (travelClass == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Travel class is not valid");
        }

        JourneySearch search = new JourneySearch();
        search.setSeeker(userService.requireById(seekerId));
        search.setOriginStation(request.originStation());
        search.setDestinationStation(request.destinationStation());
        search.setJourneyDate(request.journeyDate());
        search.setTravelClass(travelClass);
        search.setStatus(SearchStatus.ACTIVE);
        JourneySearch saved = searches.save(search);
        notifications.afterNewSearch(saved.getId());
        return SearchResponse.from(saved);
    }

    @Override
    @Transactional
    public List<SearchResponse> list(Long seekerId) {
        expirePast();
        return searches.findBySeekerIdOrderByCreatedAtDesc(seekerId).stream()
                .map(SearchResponse::from)
                .toList();
    }

    @Override
    @Transactional
    public SearchResponse get(Long seekerId, Long searchId) {
        expirePast();
        return SearchResponse.from(owned(seekerId, searchId));
    }

    @Override
    @Transactional
    public SearchResponse cancel(Long seekerId, Long searchId) {
        expirePast();
        JourneySearch search = owned(seekerId, searchId);
        if (search.getStatus() == SearchStatus.CANCELLED) {
            throw new ApiException(HttpStatus.CONFLICT, "This search is already cancelled");
        }
        if (search.getStatus() != SearchStatus.ACTIVE) {
            throw new ApiException(HttpStatus.CONFLICT, "An expired search cannot be cancelled");
        }
        search.setStatus(SearchStatus.CANCELLED);
        return SearchResponse.from(searches.save(search));
    }

    /**
     * A journey date before today is no longer active. One update marks only ACTIVE rows,
     * and it runs before seeker reads and cancellations plus once a day at 00:05.
     * Today's date stays active. Cancelled rows are left as they are.
     */
    @Override
    @Scheduled(cron = "0 5 0 * * *")
    @Transactional
    public void expirePastSearches() {
        expirePast();
    }

    private void expirePast() {
        searches.expireActiveBefore(SearchStatus.EXPIRED, SearchStatus.ACTIVE, LocalDate.now(), LocalDateTime.now());
    }

    private JourneySearch owned(Long seekerId, Long searchId) {
        return searches.findByIdAndSeekerId(searchId, seekerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Search not found"));
    }

    private static boolean sameStation(String origin, String destination) {
        return origin.toLowerCase(Locale.ROOT).equals(destination.toLowerCase(Locale.ROOT));
    }

    private static boolean hasLetter(String value) {
        return value.codePoints().anyMatch(Character::isLetter);
    }
}
