package com.easyticket.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class RoleSessionController {

    @GetMapping("/api/contributor/session")
    public Map<String, String> contributor() {
        return Map.of("role", "CONTRIBUTOR");
    }

    @GetMapping("/api/seeker/session")
    public Map<String, String> seeker() {
        return Map.of("role", "SEEKER");
    }

    @GetMapping("/api/admin/session")
    public Map<String, String> admin() {
        return Map.of("role", "ADMIN");
    }
}
