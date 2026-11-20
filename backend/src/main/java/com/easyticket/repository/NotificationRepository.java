package com.easyticket.repository;

import java.util.List;
import java.util.Optional;

import com.easyticket.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    @Query("""
            select notification
            from Notification notification
            join fetch notification.relatedIntention
            join fetch notification.relatedSearch
            where notification.recipient.id = :recipientId
            order by notification.createdAt desc
            """)
    List<Notification> findForRecipient(@Param("recipientId") Long recipientId);

    long countByRecipientIdAndReadFalse(Long recipientId);

    Optional<Notification> findByIdAndRecipientId(Long id, Long recipientId);

    boolean existsByRecipientIdAndRelatedIntentionIdAndRelatedSearchId(
            Long recipientId,
            Long relatedIntentionId,
            Long relatedSearchId
    );

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
            update Notification notification
            set notification.read = true
            where notification.recipient.id = :recipientId and notification.read = false
            """)
    int markAllRead(@Param("recipientId") Long recipientId);
}
