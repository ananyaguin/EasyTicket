package com.easyticket.admin;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import com.easyticket.entity.User;
import com.easyticket.enums.UserRole;
import com.easyticket.repository.UserRepository;
import com.easyticket.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class AdminModuleTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserService userService;

    @Autowired
    private UserRepository users;

    @Test
    void rejectsAnonymousAndNonAdmins() throws Exception {
        String contributor = register("admin-role-contributor@example.com", "CONTRIBUTOR");
        String seeker = register("admin-role-seeker@example.com", "SEEKER");

        mockMvc.perform(get("/api/admin/stats")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/admin/users")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/admin/users").header("Authorization", contributor)).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/admin/intentions").header("Authorization", seeker)).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/admin/searches").header("Authorization", contributor)).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/admin/audit-logs").header("Authorization", seeker)).andExpect(status().isForbidden());
    }

    @Test
    void reportsLiveCountsAndPagesUsersWithoutSecrets() throws Exception {
        userService.createAdmin("Admin Owner", "admin-list-owner@example.com", "password1");
        String admin = login("admin-list-owner@example.com");
        register("admin-page-filter-a@example.com", "SEEKER");
        register("admin-page-filter-b@example.com", "SEEKER");
        register("admin-page-filter-c@example.com", "CONTRIBUTOR");
        String date = LocalDate.now().plusDays(12).toString();
        MvcResult before = mockMvc.perform(get("/api/admin/stats").header("Authorization", admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalUsers").isNumber())
                .andExpect(jsonPath("$.contributors").isNumber())
                .andExpect(jsonPath("$.seekers").isNumber())
                .andExpect(jsonPath("$.activeIntentions").isNumber())
                .andExpect(jsonPath("$.withdrawnIntentions").isNumber())
                .andExpect(jsonPath("$.expiredIntentions").isNumber())
                .andExpect(jsonPath("$.activeSearches").isNumber())
                .andExpect(jsonPath("$.cancelledSearches").isNumber())
                .andExpect(jsonPath("$.expiredSearches").isNumber())
                .andExpect(jsonPath("$.totalNotifications").isNumber())
                .andExpect(jsonPath("$.potentialMatches").isNumber())
                .andExpect(jsonPath("$.password").doesNotExist())
                .andReturn();
        long matches = Long.parseLong(number(before.getResponse().getContentAsString(), "potentialMatches"));

        String contributor = register("admin-match-contributor@example.com", "CONTRIBUTOR");
        String seeker = register("admin-match-seeker@example.com", "SEEKER");
        mockMvc.perform(post("/api/contributor/intentions")
                        .header("Authorization", contributor)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(intention("Quota Junction", "Ledger Town", date, "Sleeper")))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", seeker)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(search("quota junction", "ledger town", date, "Sleeper")))
                .andExpect(status().isCreated());
        mockMvc.perform(get("/api/admin/stats").header("Authorization", admin))
                .andExpect(jsonPath("$.potentialMatches").value(matches + 1));

        mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", admin)
                        .param("q", "admin-page-filter")
                        .param("role", "SEEKER")
                        .param("page", "0")
                        .param("size", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2))
                .andExpect(jsonPath("$.totalPages").value(2))
                .andExpect(jsonPath("$.items.length()").value(1))
                .andExpect(jsonPath("$.items[0].password").doesNotExist())
                .andExpect(jsonPath("$.items[0].phone").doesNotExist())
                .andExpect(jsonPath("$.items[0].token").doesNotExist());

        String userId = idOf(mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", admin)
                        .param("q", "admin-page-filter-a@example.com"))
                .andExpect(jsonPath("$.items.length()").value(1))
                .andReturn());
        mockMvc.perform(get("/api/admin/users/" + userId).header("Authorization", admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("admin-page-filter-a@example.com"))
                .andExpect(jsonPath("$.role").value("SEEKER"))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    void guardsEnablementAndKeepsTheAuditLogAppendOnly() throws Exception {
        userService.createAdmin("Admin Actor", "admin-guard-actor@example.com", "password1");
        userService.createAdmin("Admin Second", "admin-guard-second@example.com", "password1");
        String admin = login("admin-guard-actor@example.com");
        String seeker = register("admin-guard-seeker@example.com", "SEEKER");
        String seekerId = idOf(mockMvc.perform(get("/api/auth/me").header("Authorization", seeker))
                .andExpect(status().isOk())
                .andReturn());
        long actorId = users.findByEmail("admin-guard-actor@example.com").orElseThrow().getId();

        mockMvc.perform(patch("/api/admin/users/" + actorId + "/enabled")
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"enabled\":false,\"reason\":\"Leave the desk\",\"role\":\"SEEKER\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("You cannot disable your own account"));
        mockMvc.perform(get("/api/admin/users/" + actorId).header("Authorization", admin))
                .andExpect(jsonPath("$.role").value("ADMIN"))
                .andExpect(jsonPath("$.enabled").value(true));

        mockMvc.perform(patch("/api/admin/users/" + seekerId + "/enabled")
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"enabled\":false,\"reason\":\"Duplicate signup\",\"role\":\"ADMIN\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.enabled").value(false))
                .andExpect(jsonPath("$.role").value("SEEKER"))
                .andExpect(jsonPath("$.password").doesNotExist());
        mockMvc.perform(get("/api/seeker/searches").header("Authorization", seeker)).andExpect(status().isUnauthorized());
        mockMvc.perform(patch("/api/admin/users/" + seekerId + "/enabled")
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"enabled\":true,\"reason\":\"Duplicate was a mistake\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.enabled").value(true));

        mockMvc.perform(get("/api/admin/audit-logs").header("Authorization", admin).param("size", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].actionType").value("USER_ENABLED"))
                .andExpect(jsonPath("$.items[0].targetType").value("USER"))
                .andExpect(jsonPath("$.items[0].targetId").value(Integer.parseInt(seekerId)))
                .andExpect(jsonPath("$.items[0].reason").value("Duplicate was a mistake"))
                .andExpect(jsonPath("$.items[0].email").doesNotExist())
                .andExpect(jsonPath("$.items[0].password").doesNotExist());
        String logId = idOf(mockMvc.perform(get("/api/admin/audit-logs").header("Authorization", admin).param("size", "1"))
                .andReturn());
        mockMvc.perform(patch("/api/admin/audit-logs/" + logId)
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"rewrite\"}"))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.error").value("Audit records cannot be changed"));
        mockMvc.perform(delete("/api/admin/audit-logs/" + logId).header("Authorization", admin))
                .andExpect(status().isMethodNotAllowed());
        mockMvc.perform(post("/api/admin/audit-logs")
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"insert\"}"))
                .andExpect(status().isMethodNotAllowed());

        List<User> turnedOff = new ArrayList<>();
        for (User user : users.findAll()) {
            if (user.getRole() == UserRole.ADMIN && user.isEnabled() && !user.getId().equals(actorId)) {
                user.setEnabled(false);
                users.save(user);
                turnedOff.add(user);
            }
        }
        try {
            mockMvc.perform(patch("/api/admin/users/" + actorId + "/enabled")
                            .header("Authorization", admin)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"enabled\":false,\"reason\":\"Close the platform\"}"))
                    .andExpect(status().isConflict())
                    .andExpect(jsonPath("$.error").value("The last enabled administrator cannot be disabled"));
        } finally {
            for (User user : turnedOff) {
                user.setEnabled(true);
                users.save(user);
            }
        }
    }

    @Test
    void filtersIntentionsAndSearchesAndAuditsModeration() throws Exception {
        userService.createAdmin("Admin Moderator", "admin-mod-owner@example.com", "password1");
        String admin = login("admin-mod-owner@example.com");
        String contributor = register("admin-mod-contributor@example.com", "CONTRIBUTOR");
        String seeker = register("admin-mod-seeker@example.com", "SEEKER");
        String other = register("admin-mod-other@example.com", "CONTRIBUTOR");
        String date = LocalDate.now().plusDays(14).toString();

        String intentionId = idOf(mockMvc.perform(post("/api/contributor/intentions")
                        .header("Authorization", contributor)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(intention("Adminabad Port", "Seekerpur Halt", date, "AC 2 Tier")))
                .andExpect(status().isCreated())
                .andReturn());
        String ownWithdrawal = idOf(mockMvc.perform(post("/api/contributor/intentions")
                        .header("Authorization", other)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(intention("Ownport", "Staytown", date, "Sleeper")))
                .andExpect(status().isCreated())
                .andReturn());
        mockMvc.perform(patch("/api/contributor/intentions/" + ownWithdrawal + "/withdraw").header("Authorization", other))
                .andExpect(status().isOk());
        String searchId = idOf(mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", seeker)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(search("Seekarpur Halt", "Adminabad Port", date, "Chair Car")))
                .andExpect(status().isCreated())
                .andReturn());

        mockMvc.perform(get("/api/admin/intentions").header("Authorization", admin).param("q", "adminabad").param("status", "ACTIVE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.items[0].id").value(Integer.parseInt(intentionId)))
                .andExpect(jsonPath("$.items[0].email").doesNotExist())
                .andExpect(jsonPath("$.items[0].phone").doesNotExist())
                .andExpect(jsonPath("$.items[0].pnr").doesNotExist());
        mockMvc.perform(get("/api/admin/intentions/" + intentionId).header("Authorization", admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.trainNumber").value("12951"))
                .andExpect(jsonPath("$.password").doesNotExist());
        mockMvc.perform(patch("/api/admin/intentions/" + intentionId + "/withdraw")
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"Station name was misleading\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("WITHDRAWN"));
        mockMvc.perform(get("/api/admin/intentions/" + intentionId).header("Authorization", admin))
                .andExpect(jsonPath("$.status").value("WITHDRAWN"));
        mockMvc.perform(patch("/api/admin/intentions/" + intentionId + "/restore")
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"The station name was corrected offline\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACTIVE"));
        mockMvc.perform(patch("/api/admin/intentions/" + ownWithdrawal + "/restore")
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"Contributor changed their mind\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("Only an administrator withdrawal can be restored"));

        mockMvc.perform(get("/api/admin/searches").header("Authorization", admin).param("q", "seekarpur").param("status", "ACTIVE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.items[0].id").value(Integer.parseInt(searchId)))
                .andExpect(jsonPath("$.items[0].email").doesNotExist())
                .andExpect(jsonPath("$.items[0].phone").doesNotExist());
        mockMvc.perform(get("/api/admin/searches/" + searchId).header("Authorization", admin))
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andExpect(jsonPath("$.password").doesNotExist());
        mockMvc.perform(get("/api/admin/audit-logs").header("Authorization", admin).param("q", "ignored"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].actionType").value("INTENTION_RESTORED"))
                .andExpect(jsonPath("$.items[0].targetId").value(Integer.parseInt(intentionId)));
    }

    private String register(String email, String role) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Admin Tester","email":"%s","password":"password1","role":"%s"}
                                """.formatted(email, role)))
                .andExpect(status().isCreated())
                .andReturn();
        return "Bearer " + tokenOf(result.getResponse().getContentAsString());
    }

    private String login(String email) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s","password":"password1"}
                                """.formatted(email)))
                .andExpect(status().isOk())
                .andReturn();
        return "Bearer " + tokenOf(result.getResponse().getContentAsString());
    }

    private static String tokenOf(String body) {
        int start = body.indexOf("\"token\":\"") + 9;
        return body.substring(start, body.indexOf('"', start));
    }

    private static String number(String body, String field) {
        String key = "\"" + field + "\":";
        int start = body.indexOf(key) + key.length();
        int end = start;
        while (end < body.length() && Character.isDigit(body.charAt(end))) {
            end++;
        }
        return body.substring(start, end);
    }

    private static String intention(String origin, String destination, String date, String travelClass) {
        return """
                {"originStation":"%s","destinationStation":"%s","journeyDate":"%s","trainNumber":"12951","trainName":"Mumbai Rajdhani","travelClass":"%s","ticketStatus":"Cancellation planned","cancellationReason":"Change of plans"}
                """.formatted(origin, destination, date, travelClass);
    }

    private static String search(String origin, String destination, String date, String travelClass) {
        return """
                {"originStation":"%s","destinationStation":"%s","journeyDate":"%s","travelClass":"%s"}
                """.formatted(origin, destination, date, travelClass);
    }

    private static String idOf(MvcResult result) throws Exception {
        String body = result.getResponse().getContentAsString();
        int start = body.indexOf("\"id\":") + 5;
        int end = start;
        while (end < body.length() && Character.isDigit(body.charAt(end))) {
            end++;
        }
        return body.substring(start, end);
    }
}
