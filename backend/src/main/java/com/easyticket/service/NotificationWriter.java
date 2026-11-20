package com.easyticket.service;

import com.easyticket.entity.Notification;
import com.easyticket.enums.NotificationType;
import com.easyticket.repository.CancellationIntentionRepository;
import com.easyticket.repository.JourneySearchRepository;
import com.easyticket.repository.NotificationRepository;
import com.easyticket.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationWriter {

    private final NotificationRepository notifications;
    private final UserRepository users;
    private final CancellationIntentionRepository intentions;
    private final JourneySearchRepository searches;

    public NotificationWriter(
            NotificationRepository notifications,
            UserRepository users,
            CancellationIntentionRepository intentions,
            JourneySearchRepository searches
    ) {
        this.notifications = notifications;
        this.users = users;
        this.intentions = intentions;
        this.searches = searches;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void insert(Long recipientId, Long intentionId, Long searchId, String title, String message) {
        Notification notification = new Notification();
        notification.setRecipient(users.getReferenceById(recipientId));
        notification.setType(NotificationType.POTENTIAL_MATCH);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setRelatedIntention(intentions.getReferenceById(intentionId));
        notification.setRelatedSearch(searches.getReferenceById(searchId));
        notification.setRead(false);
        notifications.saveAndFlush(notification);
    }
}
