package com.easyticket.dto;

import java.time.LocalDateTime;

import com.easyticket.entity.AdminAuditLog;
import com.easyticket.enums.AuditAction;
import com.easyticket.enums.AuditTargetType;

public record AuditLogResponse(
        Long id,
        Long adminId,
        AuditAction actionType,
        AuditTargetType targetType,
        Long targetId,
        String reason,
        String metadata,
        LocalDateTime createdAt
) {
    public static AuditLogResponse from(AdminAuditLog log) {
        return new AuditLogResponse(
                log.getId(),
                log.getAdmin().getId(),
                log.getActionType(),
                log.getTargetType(),
                log.getTargetId(),
                log.getReason(),
                log.getMetadata(),
                log.getCreatedAt()
        );
    }
}
