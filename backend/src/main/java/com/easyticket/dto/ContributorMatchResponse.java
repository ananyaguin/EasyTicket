package com.easyticket.dto;

import java.time.LocalDate;

import com.easyticket.entity.CancellationIntention;

public record ContributorMatchResponse(
        Long intentionId,
        String originStation,
        String destinationStation,
        LocalDate journeyDate,
        String travelClass,
        String trainNumber,
        String trainName,
        long matchCount
) {
    public static ContributorMatchResponse from(CancellationIntention intention, long matchCount) {
        return new ContributorMatchResponse(
                intention.getId(),
                intention.getOriginStation(),
                intention.getDestinationStation(),
                intention.getJourneyDate(),
                intention.getTravelClass().getLabel(),
                intention.getTrainNumber(),
                intention.getTrainName(),
                matchCount
        );
    }
}
