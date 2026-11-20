package com.easyticket.service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import com.easyticket.dto.ContributorMatchResponse;
import com.easyticket.dto.SeekerMatchResponse;
import com.easyticket.entity.CancellationIntention;
import com.easyticket.entity.JourneySearch;
import com.easyticket.enums.IntentionStatus;
import com.easyticket.enums.SearchStatus;
import com.easyticket.exception.ApiException;
import com.easyticket.repository.CancellationIntentionRepository;
import com.easyticket.repository.JourneySearchRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MatchingService {

    private final CancellationIntentionRepository intentions;
    private final JourneySearchRepository searches;
    private final CancellationIntentionService intentionService;
    private final JourneySearchService searchService;

    public MatchingService(
            CancellationIntentionRepository intentions,
            JourneySearchRepository searches,
            CancellationIntentionService intentionService,
            JourneySearchService searchService
    ) {
        this.intentions = intentions;
        this.searches = searches;
        this.intentionService = intentionService;
        this.searchService = searchService;
    }

    @Transactional
    public List<SeekerMatchResponse> forSeeker(Long seekerId) {
        refresh();
        return matches(seekerId).stream()
                .map(row -> SeekerMatchResponse.from(searchOf(row), intentionOf(row)))
                .toList();
    }

    @Transactional
    public SeekerMatchResponse forSeeker(Long seekerId, String matchId) {
        long[] pair = pair(matchId);
        if (pair == null) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Match not found");
        }
        refresh();
        return matches(seekerId).stream()
                .filter(row -> intentionOf(row).getId() == pair[0] && searchOf(row).getId() == pair[1])
                .findFirst()
                .map(row -> SeekerMatchResponse.from(searchOf(row), intentionOf(row)))
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Match not found"));
    }

    @Transactional
    public List<ContributorMatchResponse> forContributor(Long contributorId) {
        refresh();
        LocalDate today = LocalDate.now();
        Map<Long, Long> counts = new HashMap<>();
        for (Object[] row : intentions.countActiveMatches(contributorId, IntentionStatus.ACTIVE, SearchStatus.ACTIVE, today)) {
            counts.put(((Number) row[0]).longValue(), ((Number) row[1]).longValue());
        }
        return intentions.findByContributorIdAndStatusAndJourneyDateGreaterThanEqualOrderByCreatedAtDesc(
                        contributorId, IntentionStatus.ACTIVE, today).stream()
                .map(intention -> ContributorMatchResponse.from(intention, counts.getOrDefault(intention.getId(), 0L)))
                .toList();
    }

    private void refresh() {
        intentionService.expirePastIntentions();
        searchService.expirePastSearches();
    }

    private List<Object[]> matches(Long seekerId) {
        return searches.findActiveMatches(seekerId, SearchStatus.ACTIVE, IntentionStatus.ACTIVE, LocalDate.now());
    }

    private static JourneySearch searchOf(Object[] row) {
        return (JourneySearch) row[0];
    }

    private static CancellationIntention intentionOf(Object[] row) {
        return (CancellationIntention) row[1];
    }

    private static long[] pair(String matchId) {
        if (matchId == null) {
            return null;
        }
        String[] parts = matchId.split("-");
        if (parts.length != 2) {
            return null;
        }
        try {
            return new long[]{Long.parseLong(parts[0]), Long.parseLong(parts[1])};
        } catch (NumberFormatException exception) {
            return null;
        }
    }
}
