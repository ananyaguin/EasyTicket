package com.easyticket.service;

import java.time.LocalDate;
import java.util.List;

import com.easyticket.dto.NotificationResponse;
import com.easyticket.dto.UnreadCountResponse;
import com.easyticket.entity.CancellationIntention;
import com.easyticket.entity.JourneySearch;
import com.easyticket.entity.Notification;
import com.easyticket.entity.User;
import com.easyticket.enums.IntentionStatus;
import com.easyticket.enums.SearchStatus;
import com.easyticket.exception.ApiException;
import com.easyticket.repository.CancellationIntentionRepository;
import com.easyticket.repository.JourneySearchRepository;
import com.easyticket.repository.NotificationRepository;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
public class NotificationService {

    public static final String MESSAGE =
            "Potential cancellation match found. This is not confirmed seat availability. Verify availability through authorised railway channels.";

    public static final String INACTIVE = "This potential match is no longer active.";

    private final NotificationRepository notifications;
    private final CancellationIntentionRepository intentions;
    private final JourneySearchRepository searches;
    private final NotificationWriter writer;
    private final ObjectProvider<NotificationService> self;

    public NotificationService(
            NotificationRepository notifications,
            CancellationIntentionRepository intentions,
            JourneySearchRepository searches,
            NotificationWriter writer,
            ObjectProvider<NotificationService> self
    ) {
        this.notifications = notifications;
        this.intentions = intentions;
        this.searches = searches;
        this.writer = writer;
        this.self = self;
    }

    public void afterNewIntention(Long intentionId) {
        afterCommit(() -> self.getObject().recordForIntention(intentionId));
    }

    public void afterNewSearch(Long searchId) {
        afterCommit(() -> self.getObject().recordForSearch(searchId));
    }

    @Transactional
    public void recordForIntention(Long intentionId) {
        CancellationIntention intention = intentions.findById(intentionId).orElse(null);
        if (intention == null || !eligible(intention)) {
            return;
        }
        List<JourneySearch> matches = searches.findActiveMatchesForIntention(
                intention.getOriginStation(),
                intention.getDestinationStation(),
                intention.getJourneyDate(),
                intention.getTravelClass(),
                SearchStatus.ACTIVE,
                LocalDate.now()
        );
        for (JourneySearch search : matches) {
            notifyPair(intention, search);
        }
    }

    @Transactional
    public void recordForSearch(Long searchId) {
        JourneySearch search = searches.findById(searchId).orElse(null);
        if (search == null || !eligible(search)) {
            return;
        }
        List<CancellationIntention> matches = intentions.findActiveMatchesForSearch(
                search.getOriginStation(),
                search.getDestinationStation(),
                search.getJourneyDate(),
                search.getTravelClass(),
                IntentionStatus.ACTIVE,
                LocalDate.now()
        );
        for (CancellationIntention intention : matches) {
            notifyPair(intention, search);
        }
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> list(Long recipientId) {
        return notifications.findForRecipient(recipientId).stream().map(NotificationResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public UnreadCountResponse unreadCount(Long recipientId) {
        return new UnreadCountResponse(notifications.countByRecipientIdAndReadFalse(recipientId));
    }

    @Transactional
    public NotificationResponse markRead(Long recipientId, Long notificationId) {
        Notification notification = notifications.findByIdAndRecipientId(notificationId, recipientId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Notification not found"));
        notification.setRead(true);
        return NotificationResponse.from(notification);
    }

    @Transactional
    public UnreadCountResponse markAllRead(Long recipientId) {
        notifications.markAllRead(recipientId);
        return new UnreadCountResponse(0);
    }

    private void notifyPair(CancellationIntention intention, JourneySearch search) {
        String title = title(intention.getOriginStation(), intention.getDestinationStation());
        write(intention.getContributor(), intention, search, title);
        write(search.getSeeker(), intention, search, title);
    }

    private void write(User recipient, CancellationIntention intention, JourneySearch search, String title) {
        if (notifications.existsByRecipientIdAndRelatedIntentionIdAndRelatedSearchId(
                recipient.getId(), intention.getId(), search.getId())) {
            return;
        }
        try {
            writer.insert(recipient.getId(), intention.getId(), search.getId(), title, MESSAGE);
        } catch (DataIntegrityViolationException ignored) {
            // The unique pair constraint already recorded this notice.
        }
    }

    private static boolean eligible(CancellationIntention intention) {
        return intention.getStatus() == IntentionStatus.ACTIVE && !intention.getJourneyDate().isBefore(LocalDate.now());
    }

    private static boolean eligible(JourneySearch search) {
        return search.getStatus() == SearchStatus.ACTIVE && !search.getJourneyDate().isBefore(LocalDate.now());
    }

    private static String title(String origin, String destination) {
        String value = "Potential match: " + origin.trim() + " → " + destination.trim();
        return value.length() <= 120 ? value : value.substring(0, 120);
    }

    private static void afterCommit(Runnable action) {
        if (!TransactionSynchronizationManager.isSynchronizationActive()) {
            action.run();
            return;
        }
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                action.run();
            }
        });
    }
}
