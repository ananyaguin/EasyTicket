package com.easyticket.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.easyticket.entity.JourneySearch;
import com.easyticket.enums.SearchStatus;

public record SearchResponse(
        Long id,
        String originStation,
        String destinationStation,
        LocalDate journeyDate,
        String travelClass,
        SearchStatus status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static SearchResponse from(JourneySearch search) {
        return new SearchResponse(
                search.getId(),
                search.getOriginStation(),
                search.getDestinationStation(),
                search.getJourneyDate(),
                search.getTravelClass().getLabel(),
                search.getStatus(),
                search.getCreatedAt(),
                search.getUpdatedAt()
        );
    }
}
