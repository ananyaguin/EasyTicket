package com.easyticket.controller;

import com.easyticket.dto.AccountStatusRequest;
import com.easyticket.dto.AdminIntentionResponse;
import com.easyticket.dto.AdminSearchResponse;
import com.easyticket.dto.AdminStatsResponse;
import com.easyticket.dto.AdminUserResponse;
import com.easyticket.dto.AuditLogResponse;
import com.easyticket.dto.ModerationRequest;
import com.easyticket.dto.PageResponse;
import com.easyticket.security.UserPrincipal;
import com.easyticket.service.AdminService;
import jakarta.validation.Valid;
import com.easyticket.exception.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService admin;

    public AdminController(AdminService admin) {
        this.admin = admin;
    }

    @GetMapping("/stats")
    public AdminStatsResponse stats() {
        return admin.stats();
    }

    @GetMapping("/users")
    public PageResponse<AdminUserResponse> users(
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size
    ) {
        return admin.users(role, q, page, size);
    }

    @GetMapping("/users/{id}")
    public AdminUserResponse user(@PathVariable Long id) {
        return admin.user(id);
    }

    @PatchMapping("/users/{id}/enabled")
    public AdminUserResponse setEnabled(
            @PathVariable Long id,
            @Valid @RequestBody AccountStatusRequest request,
            Authentication authentication
    ) {
        return admin.setEnabled(adminId(authentication), id, request);
    }

    @GetMapping("/intentions")
    public PageResponse<AdminIntentionResponse> intentions(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size
    ) {
        return admin.intentions(status, q, page, size);
    }

    @GetMapping("/intentions/{id}")
    public AdminIntentionResponse intention(@PathVariable Long id) {
        return admin.intention(id);
    }

    @PatchMapping("/intentions/{id}/withdraw")
    public AdminIntentionResponse withdraw(
            @PathVariable Long id,
            @Valid @RequestBody ModerationRequest request,
            Authentication authentication
    ) {
        return admin.withdrawIntention(adminId(authentication), id, request.reason());
    }

    @PatchMapping("/intentions/{id}/restore")
    public AdminIntentionResponse restore(
            @PathVariable Long id,
            @Valid @RequestBody ModerationRequest request,
            Authentication authentication
    ) {
        return admin.restoreIntention(adminId(authentication), id, request.reason());
    }

    @GetMapping("/searches")
    public PageResponse<AdminSearchResponse> searches(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size
    ) {
        return admin.searches(status, q, page, size);
    }

    @GetMapping("/searches/{id}")
    public AdminSearchResponse search(@PathVariable Long id) {
        return admin.search(id);
    }

    @RequestMapping(path = {"/audit-logs", "/audit-logs/{id}"}, method = {RequestMethod.POST, RequestMethod.PUT, RequestMethod.PATCH, RequestMethod.DELETE})
    public void rejectAuditChange() {
        throw new ApiException(HttpStatus.METHOD_NOT_ALLOWED, "Audit records cannot be changed");
    }

    @GetMapping("/audit-logs")
    public PageResponse<AuditLogResponse> auditLogs(
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size
    ) {
        return admin.auditLogs(page, size);
    }

    private static Long adminId(Authentication authentication) {
        return ((UserPrincipal) authentication.getPrincipal()).id();
    }
}
