package com.easyticket.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateSearchRequest(
        @NotBlank(message = "Source station is required")
        @Size(min = 2, max = 80, message = "Source station must be 2 to 80 characters")
        String originStation,
        @NotBlank(message = "Destination station is required")
        @Size(min = 2, max = 80, message = "Destination station must be 2 to 80 characters")
        String destinationStation,
        @NotNull(message = "Journey date is required")
        @FutureOrPresent(message = "Journey date must be today or in the future")
        LocalDate journeyDate,
        @NotBlank(message = "Travel class is required")
        String travelClass
) {
    public CreateSearchRequest {
        originStation = trim(originStation);
        destinationStation = trim(destinationStation);
        travelClass = trim(travelClass);
    }

    private static String trim(String value) {
        return value == null ? null : value.trim();
    }
}
