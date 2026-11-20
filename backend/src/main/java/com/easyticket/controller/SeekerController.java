package com.easyticket.controller;

import java.util.List;

import com.easyticket.dto.CreateSearchRequest;
import com.easyticket.dto.SearchResponse;
import com.easyticket.exception.ApiException;
import com.easyticket.security.UserPrincipal;
import com.easyticket.service.JourneySearchService;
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
@RequestMapping("/api/seeker/searches")
public class SeekerController {

    private final JourneySearchService searches;

    public SeekerController(JourneySearchService searches) {
        this.searches = searches;
    }

    @PostMapping
    public ResponseEntity<SearchResponse> create(
            @Valid @RequestBody CreateSearchRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(searches.create(seekerId(authentication), request));
    }

    @GetMapping
    public List<SearchResponse> list(Authentication authentication) {
        return searches.list(seekerId(authentication));
    }

    @GetMapping("/{id}")
    public SearchResponse get(@PathVariable Long id, Authentication authentication) {
        return searches.get(seekerId(authentication), id);
    }

    @PatchMapping("/{id}/cancel")
    public SearchResponse cancel(@PathVariable Long id, Authentication authentication) {
        return searches.cancel(seekerId(authentication), id);
    }

    private static Long seekerId(Authentication authentication) {
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return principal.id();
    }
}
