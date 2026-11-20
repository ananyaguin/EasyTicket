package com.easyticket.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.easyticket.entity.CancellationIntention;
import com.easyticket.enums.IntentionStatus;

public record IntentionResponse(
        Long id,
        String originStation,
        String destinationStation,
        LocalDate journeyDate,
        String trainNumber,
        String trainName,
        String travelClass,
        String ticketStatus,
        String cancellationReason,
        IntentionStatus status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static IntentionResponse from(CancellationIntention intention) {
        return new IntentionResponse(
                intention.getId(),
                intention.getOriginStation(),
                intention.getDestinationStation(),
                intention.getJourneyDate(),
                intention.getTrainNumber(),
                intention.getTrainName(),
                intention.getTravelClass().getLabel(),
                intention.getTicketStatus().getLabel(),
                intention.getCancellationReason().getLabel(),
                intention.getStatus(),
                intention.getCreatedAt(),
                intention.getUpdatedAt()
        );
    }
}
