package com.easyticket.dto;

public record AdminStatsResponse(
        long totalUsers,
        long contributors,
        long seekers,
        long activeIntentions,
        long withdrawnIntentions,
        long expiredIntentions,
        long activeSearches,
        long cancelledSearches,
        long expiredSearches,
        long totalNotifications,
        long potentialMatches
) {
}
