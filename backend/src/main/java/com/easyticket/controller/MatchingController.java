package com.easyticket.controller;

import java.util.List;

import com.easyticket.dto.ContributorMatchResponse;
import com.easyticket.dto.SeekerMatchResponse;
import com.easyticket.exception.ApiException;
import com.easyticket.security.UserPrincipal;
import com.easyticket.service.MatchingService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class MatchingController {

    private final MatchingService matching;

    public MatchingController(MatchingService matching) {
        this.matching = matching;
    }

    @GetMapping("/api/seeker/matches")
    public List<SeekerMatchResponse> seekerMatches(Authentication authentication) {
        return matching.forSeeker(userId(authentication));
    }

    @GetMapping("/api/seeker/matches/{id}")
    public SeekerMatchResponse seekerMatch(@PathVariable String id, Authentication authentication) {
        return matching.forSeeker(userId(authentication), id);
    }

    @GetMapping("/api/contributor/matches")
    public List<ContributorMatchResponse> contributorMatches(Authentication authentication) {
        return matching.forContributor(userId(authentication));
    }

    private static Long userId(Authentication authentication) {
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return principal.id();
    }
}
