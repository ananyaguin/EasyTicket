package com.easyticket.controller;

import java.util.List;

import com.easyticket.dto.CreateIntentionRequest;
import com.easyticket.dto.IntentionResponse;
import com.easyticket.exception.ApiException;
import com.easyticket.security.UserPrincipal;
import com.easyticket.service.CancellationIntentionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/contributor/intentions")
public class ContributorController {

    private final CancellationIntentionService intentions;

    public ContributorController(CancellationIntentionService intentions) {
        this.intentions = intentions;
    }

    @PostMapping
    public ResponseEntity<IntentionResponse> create(
            @Valid @RequestBody CreateIntentionRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(intentions.create(contributorId(authentication), request));
    }

    @GetMapping
    public List<IntentionResponse> list(Authentication authentication) {
        return intentions.list(contributorId(authentication));
    }

    @GetMapping("/{id}")
    public IntentionResponse get(@PathVariable Long id, Authentication authentication) {
        return intentions.get(contributorId(authentication), id);
    }

    @PatchMapping("/{id}/withdraw")
    public IntentionResponse withdraw(@PathVariable Long id, Authentication authentication) {
        return intentions.withdraw(contributorId(authentication), id);
    }

    private static Long contributorId(Authentication authentication) {
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return principal.id();
    }
}
