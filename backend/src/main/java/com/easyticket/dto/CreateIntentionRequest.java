package com.easyticket.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateIntentionRequest(
        @NotBlank(message = "Source station is required")
        @Size(min = 2, max = 80, message = "Source station must be 2 to 80 characters")
        String originStation,
        @NotBlank(message = "Destination station is required")
        @Size(min = 2, max = 80, message = "Destination station must be 2 to 80 characters")
        String destinationStation,
        @NotNull(message = "Journey date is required")
        @Future(message = "Journey date must be in the future")
        LocalDate journeyDate,
        @NotBlank(message = "Train number is required")
        @Size(max = 20, message = "Train number must be 20 characters or fewer")
        String trainNumber,
        @Size(max = 80, message = "Train name must be 80 characters or fewer")
        String trainName,
        @NotBlank(message = "Travel class is required")
        String travelClass,
        @NotBlank(message = "Ticket status is required")
        String ticketStatus,
        @NotBlank(message = "Cancellation reason is required")
        String cancellationReason
) {
    public CreateIntentionRequest {
        originStation = trim(originStation);
        destinationStation = trim(destinationStation);
        trainNumber = trim(trainNumber);
        trainName = blankToNull(trim(trainName));
        travelClass = trim(travelClass);
        ticketStatus = trim(ticketStatus);
        cancellationReason = trim(cancellationReason);
    }

    private static String trim(String value) {
        return value == null ? null : value.trim();
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value;
    }
}
