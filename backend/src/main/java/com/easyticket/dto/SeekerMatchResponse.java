package com.easyticket.dto;

import java.time.LocalDate;

import com.easyticket.entity.CancellationIntention;
import com.easyticket.entity.JourneySearch;

public record SeekerMatchResponse(
        String id,
        Long intentionId,
        Long searchId,
        String originStation,
        String destinationStation,
        LocalDate journeyDate,
        String travelClass,
        String trainNumber,
        String trainName,
        String ticketStatus,
        String cancellationReason,
        String status
) {
    public static SeekerMatchResponse from(JourneySearch search, CancellationIntention intention) {
        return new SeekerMatchResponse(
                intention.getId() + "-" + search.getId(),
                intention.getId(),
                search.getId(),
                intention.getOriginStation(),
                intention.getDestinationStation(),
                intention.getJourneyDate(),
                intention.getTravelClass().getLabel(),
                intention.getTrainNumber(),
                intention.getTrainName(),
                intention.getTicketStatus().getLabel(),
                intention.getCancellationReason().getLabel(),
                "POTENTIAL"
        );
    }
}
