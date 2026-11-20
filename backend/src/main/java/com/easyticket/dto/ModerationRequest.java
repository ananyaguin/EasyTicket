package com.easyticket.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ModerationRequest(
        @NotBlank(message = "A reason is required")
        @Size(max = 500, message = "Reason must be 500 characters or fewer")
        String reason
) {
    public ModerationRequest {
        if (reason != null) {
            reason = reason.trim();
        }
    }
}
