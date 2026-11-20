package com.easyticket.controller;

import java.util.List;

import com.easyticket.dto.NotificationResponse;
import com.easyticket.dto.UnreadCountResponse;
import com.easyticket.security.UserPrincipal;
import com.easyticket.service.NotificationService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notifications;

    public NotificationController(NotificationService notifications) {
        this.notifications = notifications;
    }

    @GetMapping
    public List<NotificationResponse> list(Authentication authentication) {
        return notifications.list(userId(authentication));
    }

    @GetMapping("/unread-count")
    public UnreadCountResponse unreadCount(Authentication authentication) {
        return notifications.unreadCount(userId(authentication));
    }

    @PatchMapping("/{id}/read")
    public NotificationResponse markRead(@PathVariable Long id, Authentication authentication) {
        return notifications.markRead(userId(authentication), id);
    }

    @PatchMapping("/read-all")
    public UnreadCountResponse markAllRead(Authentication authentication) {
        return notifications.markAllRead(userId(authentication));
    }

    private static Long userId(Authentication authentication) {
        return ((UserPrincipal) authentication.getPrincipal()).id();
    }
}
