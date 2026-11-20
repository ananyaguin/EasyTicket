package com.easyticket.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.easyticket.entity.CancellationIntention;
import com.easyticket.entity.JourneySearch;
import com.easyticket.entity.Notification;
import com.easyticket.enums.IntentionStatus;
import com.easyticket.enums.NotificationType;
import com.easyticket.enums.SearchStatus;
import com.easyticket.enums.UserRole;

public record NotificationResponse(
        Long id,
        Long recipientId,
        NotificationType type,
        String title,
        String message,
        Long relatedIntentionId,
        Long relatedSearchId,
        boolean read,
        boolean matchActive,
        LocalDateTime createdAt,
        String href
) {
    public static NotificationResponse from(Notification notification) {
        CancellationIntention intention = notification.getRelatedIntention();
        JourneySearch search = notification.getRelatedSearch();
        boolean active = stillActive(intention) && stillActive(search);
        return new NotificationResponse(
                notification.getId(),
                notification.getRecipient().getId(),
                notification.getType(),
                notification.getTitle(),
                notification.getMessage(),
                intention.getId(),
                search.getId(),
                notification.isRead(),
                active,
                notification.getCreatedAt(),
                href(notification.getRecipient().getRole(), intention.getId(), search.getId(), active)
        );
    }

    private static boolean stillActive(CancellationIntention intention) {
        return intention.getStatus() == IntentionStatus.ACTIVE && !intention.getJourneyDate().isBefore(LocalDate.now());
    }

    private static boolean stillActive(JourneySearch search) {
        return search.getStatus() == SearchStatus.ACTIVE && !search.getJourneyDate().isBefore(LocalDate.now());
    }

    private static String href(UserRole role, Long intentionId, Long searchId, boolean active) {
        if (role == UserRole.SEEKER) {
            return active
                    ? "/seeker/matches/" + intentionId + "-" + searchId
                    : "/seeker/searches/" + searchId;
        }
        return "/contributor/journeys/" + intentionId;
    }
}
