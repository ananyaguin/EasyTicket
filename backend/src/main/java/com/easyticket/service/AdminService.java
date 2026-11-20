package com.easyticket.service;

import java.time.LocalDate;
import java.util.List;

import com.easyticket.dto.AccountStatusRequest;
import com.easyticket.dto.AdminIntentionResponse;
import com.easyticket.dto.AdminSearchResponse;
import com.easyticket.dto.AdminStatsResponse;
import com.easyticket.dto.AdminUserResponse;
import com.easyticket.dto.AuditLogResponse;
import com.easyticket.dto.PageResponse;
import com.easyticket.entity.AdminAuditLog;
import com.easyticket.entity.CancellationIntention;
import com.easyticket.entity.JourneySearch;
import com.easyticket.entity.User;
import com.easyticket.enums.AuditAction;
import com.easyticket.enums.AuditTargetType;
import com.easyticket.enums.IntentionStatus;
import com.easyticket.enums.SearchStatus;
import com.easyticket.enums.UserRole;
import com.easyticket.exception.ApiException;
import com.easyticket.repository.AdminAuditLogRepository;
import com.easyticket.repository.CancellationIntentionRepository;
import com.easyticket.repository.JourneySearchRepository;
import com.easyticket.repository.NotificationRepository;
import com.easyticket.repository.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminService {

    private final UserRepository users;
    private final CancellationIntentionRepository intentions;
    private final JourneySearchRepository searches;
    private final NotificationRepository notifications;
    private final AdminAuditLogRepository audits;
    private final CancellationIntentionService intentionService;
    private final JourneySearchService searchService;

    public AdminService(
            UserRepository users,
            CancellationIntentionRepository intentions,
            JourneySearchRepository searches,
            NotificationRepository notifications,
            AdminAuditLogRepository audits,
            CancellationIntentionService intentionService,
            JourneySearchService searchService
    ) {
        this.users = users;
        this.intentions = intentions;
        this.searches = searches;
        this.notifications = notifications;
        this.audits = audits;
        this.intentionService = intentionService;
        this.searchService = searchService;
    }

    @Transactional
    public AdminStatsResponse stats() {
        intentionService.expirePastIntentions();
        searchService.expirePastSearches();
        List<Object[]> intentionCounts = intentions.countGroupedByStatus();
        List<Object[]> searchCounts = searches.countGroupedByStatus();
        return new AdminStatsResponse(
                users.count(),
                users.countByRole(UserRole.CONTRIBUTOR),
                users.countByRole(UserRole.SEEKER),
                count(intentionCounts, IntentionStatus.ACTIVE),
                count(intentionCounts, IntentionStatus.WITHDRAWN),
                count(intentionCounts, IntentionStatus.EXPIRED),
                count(searchCounts, SearchStatus.ACTIVE),
                count(searchCounts, SearchStatus.CANCELLED),
                count(searchCounts, SearchStatus.EXPIRED),
                notifications.count(),
                intentions.countPotentialMatches(IntentionStatus.ACTIVE, SearchStatus.ACTIVE, LocalDate.now())
        );
    }

    @Transactional(readOnly = true)
    public PageResponse<AdminUserResponse> users(String role, String query, Integer page, Integer size) {
        return PageResponse.of(users.searchForAdmin(role(role), text(query), page(page, size, "createdAt"))
                .map(AdminUserResponse::from));
    }

    @Transactional(readOnly = true)
    public AdminUserResponse user(Long id) {
        return AdminUserResponse.from(requireUser(id));
    }

    @Transactional
    public AdminUserResponse setEnabled(Long adminId, Long userId, AccountStatusRequest request) {
        User user = requireUser(userId);
        boolean enabled = request.enabled();
        if (!enabled && user.getRole() == UserRole.ADMIN && user.isEnabled()
                && users.countByRoleAndEnabledTrue(UserRole.ADMIN) <= 1) {
            throw new ApiException(HttpStatus.CONFLICT, "The last enabled administrator cannot be disabled");
        }
        if (!enabled && user.getId().equals(adminId)) {
            throw new ApiException(HttpStatus.CONFLICT, "You cannot disable your own account");
        }
        if (user.isEnabled() == enabled) {
            throw new ApiException(HttpStatus.CONFLICT, enabled
                    ? "This account is already enabled"
                    : "This account is already disabled");
        }
        user.setEnabled(enabled);
        users.save(user);
        record(adminId, enabled ? AuditAction.USER_ENABLED : AuditAction.USER_DISABLED, AuditTargetType.USER, user.getId(),
                request.reason(), "role=" + user.getRole().name());
        return AdminUserResponse.from(user);
    }

    @Transactional
    public PageResponse<AdminIntentionResponse> intentions(String status, String query, Integer page, Integer size) {
        intentionService.expirePastIntentions();
        return PageResponse.of(intentions.searchForAdmin(intentionStatus(status), text(query), page(page, size, "createdAt"))
                .map(AdminIntentionResponse::from));
    }

    @Transactional
    public AdminIntentionResponse intention(Long id) {
        intentionService.expirePastIntentions();
        return AdminIntentionResponse.from(requireIntention(id));
    }

    @Transactional
    public AdminIntentionResponse withdrawIntention(Long adminId, Long intentionId, String reason) {
        intentionService.expirePastIntentions();
        CancellationIntention intention = requireIntention(intentionId);
        if (intention.getStatus() == IntentionStatus.WITHDRAWN) {
            throw new ApiException(HttpStatus.CONFLICT, "This intention is already withdrawn");
        }
        if (intention.getStatus() != IntentionStatus.ACTIVE) {
            throw new ApiException(HttpStatus.CONFLICT, "An expired intention cannot be withdrawn");
        }
        intention.setStatus(IntentionStatus.WITHDRAWN);
        intentions.save(intention);
        record(adminId, AuditAction.INTENTION_WITHDRAWN, AuditTargetType.INTENTION, intention.getId(), reason, "from=ACTIVE");
        return AdminIntentionResponse.from(intention);
    }

    @Transactional
    public AdminIntentionResponse restoreIntention(Long adminId, Long intentionId, String reason) {
        intentionService.expirePastIntentions();
        CancellationIntention intention = requireIntention(intentionId);
        if (intention.getStatus() != IntentionStatus.WITHDRAWN) {
            throw new ApiException(HttpStatus.CONFLICT, "Only a withdrawn intention can be restored");
        }
        if (intention.getJourneyDate().isBefore(LocalDate.now())) {
            throw new ApiException(HttpStatus.CONFLICT, "An expired intention cannot be restored");
        }
        AdminAuditLog latest = audits.findFirstByTargetTypeAndTargetIdOrderByIdDesc(AuditTargetType.INTENTION, intentionId)
                .orElse(null);
        if (latest == null || latest.getActionType() != AuditAction.INTENTION_WITHDRAWN) {
            throw new ApiException(HttpStatus.CONFLICT, "Only an administrator withdrawal can be restored");
        }
        intention.setStatus(IntentionStatus.ACTIVE);
        intentions.save(intention);
        record(adminId, AuditAction.INTENTION_RESTORED, AuditTargetType.INTENTION, intention.getId(), reason, "from=WITHDRAWN");
        return AdminIntentionResponse.from(intention);
    }

    @Transactional
    public PageResponse<AdminSearchResponse> searches(String status, String query, Integer page, Integer size) {
        searchService.expirePastSearches();
        return PageResponse.of(searches.searchForAdmin(searchStatus(status), text(query), page(page, size, "createdAt"))
                .map(AdminSearchResponse::from));
    }

    @Transactional
    public AdminSearchResponse search(Long id) {
        searchService.expirePastSearches();
        return AdminSearchResponse.from(requireSearch(id));
    }

    @Transactional(readOnly = true)
    public PageResponse<AuditLogResponse> auditLogs(Integer page, Integer size) {
        return PageResponse.of(audits.findAll(page(page, size, "createdAt")).map(AuditLogResponse::from));
    }

    private void record(Long adminId, AuditAction action, AuditTargetType targetType, Long targetId, String reason, String metadata) {
        AdminAuditLog log = new AdminAuditLog();
        log.setAdmin(users.getReferenceById(adminId));
        log.setActionType(action);
        log.setTargetType(targetType);
        log.setTargetId(targetId);
        log.setReason(reason);
        log.setMetadata(metadata);
        audits.save(log);
    }

    private User requireUser(Long id) {
        return users.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private CancellationIntention requireIntention(Long id) {
        return intentions.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Intention not found"));
    }

    private JourneySearch requireSearch(Long id) {
        return searches.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Search not found"));
    }

    private static PageRequest page(Integer page, Integer size, String sort) {
        int pageNumber = page == null ? 0 : page;
        int pageSize = size == null ? 20 : size;
        if (pageNumber < 0 || pageSize < 1 || pageSize > 50) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Page must be 0 or more and size must be from 1 to 50");
        }
        return PageRequest.of(pageNumber, pageSize, Sort.by(Sort.Direction.DESC, sort));
    }

    private static String text(String query) {
        if (query == null || query.isBlank()) {
            return null;
        }
        String trimmed = query.trim();
        if (trimmed.length() > 80) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Search text must be 80 characters or fewer");
        }
        return trimmed;
    }

    private static UserRole role(String role) {
        if (role == null || role.isBlank()) {
            return null;
        }
        try {
            return UserRole.valueOf(role.trim());
        } catch (IllegalArgumentException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Role is not valid");
        }
    }

    private static IntentionStatus intentionStatus(String status) {
        if (status == null || status.isBlank()) {
            return null;
        }
        try {
            return IntentionStatus.valueOf(status.trim());
        } catch (IllegalArgumentException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Status is not valid");
        }
    }

    private static SearchStatus searchStatus(String status) {
        if (status == null || status.isBlank()) {
            return null;
        }
        try {
            return SearchStatus.valueOf(status.trim());
        } catch (IllegalArgumentException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Status is not valid");
        }
    }

    private static long count(List<Object[]> rows, Enum<?> status) {
        for (Object[] row : rows) {
            if (row[0] == status) {
                return ((Number) row[1]).longValue();
            }
        }
        return 0;
    }
}
