package com.easyticket.repository;

import java.util.Optional;

import com.easyticket.entity.AdminAuditLog;
import com.easyticket.enums.AuditTargetType;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdminAuditLogRepository extends JpaRepository<AdminAuditLog, Long> {

    Optional<AdminAuditLog> findFirstByTargetTypeAndTargetIdOrderByIdDesc(AuditTargetType targetType, Long targetId);
}
