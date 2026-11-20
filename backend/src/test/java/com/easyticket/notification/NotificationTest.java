package com.easyticket.notification;

import java.time.LocalDate;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import com.easyticket.entity.User;
import com.easyticket.repository.NotificationRepository;
import com.easyticket.repository.UserRepository;
import com.easyticket.service.NotificationService;
import com.easyticket.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class NotificationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository users;

    @Autowired
    private UserService userService;

    @Autowired
    private NotificationRepository notifications;

    @Autowired
    private NotificationService notificationService;

    @Test
    void notifiesBothParticipantsOnceAndIgnoresReadsAndUnmatchedRecords() throws Exception {
        String contributor = token("notify-owner-contributor@example.com", "CONTRIBUTOR");
        String seeker = token("notify-owner-seeker@example.com", "SEEKER");
        String other = token("notify-other-seeker@example.com", "SEEKER");
        String date = LocalDate.now().plusDays(9).toString();

        String intentionId = idOf(mockMvc.perform(post("/api/contributor/intentions")
                        .header("Authorization", contributor)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(intention("Pune", "Nagpur", date, "Sleeper")))
                .andExpect(status().isCreated())
                .andReturn());
        mockMvc.perform(get("/api/notifications").header("Authorization", contributor))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        String searchId = idOf(mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", seeker)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(search("pune", "nagpur", date, "Sleeper")))
                .andExpect(status().isCreated())
                .andReturn());
        mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", other)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(search("Pune", "Nagpur", date, "Chair Car")))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/notifications").header("Authorization", seeker))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].type").value("POTENTIAL_MATCH"))
                .andExpect(jsonPath("$[0].title").value("Potential match: Pune → Nagpur"))
                .andExpect(jsonPath("$[0].message").value(NotificationService.MESSAGE))
                .andExpect(jsonPath("$[0].relatedIntentionId").value(Integer.parseInt(intentionId)))
                .andExpect(jsonPath("$[0].relatedSearchId").value(Integer.parseInt(searchId)))
                .andExpect(jsonPath("$[0].read").value(false))
                .andExpect(jsonPath("$[0].matchActive").value(true))
                .andExpect(jsonPath("$[0].email").doesNotExist())
                .andExpect(jsonPath("$[0].phone").doesNotExist())
                .andExpect(jsonPath("$[0].password").doesNotExist())
                .andExpect(jsonPath("$[0].pnr").doesNotExist());
        mockMvc.perform(get("/api/notifications").header("Authorization", contributor))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].relatedSearchId").value(Integer.parseInt(searchId)))
                .andExpect(jsonPath("$[0].email").doesNotExist());
        mockMvc.perform(get("/api/notifications/unread-count").header("Authorization", seeker))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.count").value(1));
        mockMvc.perform(get("/api/notifications").header("Authorization", other))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        mockMvc.perform(get("/api/seeker/matches").header("Authorization", seeker)).andExpect(status().isOk());
        mockMvc.perform(get("/api/seeker/matches").header("Authorization", seeker)).andExpect(status().isOk());
        mockMvc.perform(get("/api/contributor/matches").header("Authorization", contributor)).andExpect(status().isOk());
        notificationService.recordForIntention(Long.valueOf(intentionId));
        notificationService.recordForSearch(Long.valueOf(searchId));

        User contributorUser = users.findByEmail("notify-owner-contributor@example.com").orElseThrow();
        User seekerUser = users.findByEmail("notify-owner-seeker@example.com").orElseThrow();
        assertEquals(1, notifications.findForRecipient(contributorUser.getId()).size());
        assertEquals(1, notifications.findForRecipient(seekerUser.getId()).size());

        ExecutorService pool = Executors.newFixedThreadPool(2);
        CountDownLatch ready = new CountDownLatch(2);
        CountDownLatch go = new CountDownLatch(1);
        Callable<Void> again = () -> {
            ready.countDown();
            go.await(5, TimeUnit.SECONDS);
            notificationService.recordForIntention(Long.valueOf(intentionId));
            notificationService.recordForSearch(Long.valueOf(searchId));
            return null;
        };
        Future<Void> first = pool.submit(again);
        Future<Void> second = pool.submit(again);
        ready.await(5, TimeUnit.SECONDS);
        go.countDown();
        first.get(10, TimeUnit.SECONDS);
        second.get(10, TimeUnit.SECONDS);
        pool.shutdown();
        assertEquals(1, notifications.findForRecipient(contributorUser.getId()).size());
        assertEquals(1, notifications.findForRecipient(seekerUser.getId()).size());
    }

    @Test
    void marksReadWithoutDeletingAndKeepsHistoryAfterWithdrawal() throws Exception {
        String contributor = token("notify-life-contributor@example.com", "CONTRIBUTOR");
        String seeker = token("notify-life-seeker@example.com", "SEEKER");
        String secondSeeker = token("notify-life-second@example.com", "SEEKER");
        String date = LocalDate.now().plusDays(11).toString();

        String intentionId = idOf(mockMvc.perform(post("/api/contributor/intentions")
                        .header("Authorization", contributor)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(intention("Jaipur", "Delhi", date, "AC 3 Tier")))
                .andExpect(status().isCreated())
                .andReturn());
        String searchId = idOf(mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", seeker)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(search("Jaipur", "Delhi", date, "AC 3 Tier")))
                .andExpect(status().isCreated())
                .andReturn());
        mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", secondSeeker)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(search("Jaipur", "Delhi", date, "AC 3 Tier")))
                .andExpect(status().isCreated());

        String firstId = idOf(mockMvc.perform(get("/api/notifications").header("Authorization", contributor))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andReturn());
        mockMvc.perform(patch("/api/notifications/" + firstId + "/read").header("Authorization", contributor))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.read").value(true))
                .andExpect(jsonPath("$.id").value(Integer.parseInt(firstId)));
        mockMvc.perform(get("/api/notifications/unread-count").header("Authorization", contributor))
                .andExpect(jsonPath("$.count").value(1));
        mockMvc.perform(patch("/api/notifications/read-all").header("Authorization", contributor))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.count").value(0));
        mockMvc.perform(get("/api/notifications").header("Authorization", contributor))
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].read").value(true))
                .andExpect(jsonPath("$[1].read").value(true));

        User seekerUser = users.findByEmail("notify-life-seeker@example.com").orElseThrow();
        long seekerNotice = notifications.findForRecipient(seekerUser.getId()).get(0).getId();
        mockMvc.perform(patch("/api/notifications/" + seekerNotice + "/read").header("Authorization", contributor))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Notification not found"));

        mockMvc.perform(patch("/api/contributor/intentions/" + intentionId + "/withdraw").header("Authorization", contributor))
                .andExpect(status().isOk());
        mockMvc.perform(patch("/api/seeker/searches/" + searchId + "/cancel").header("Authorization", seeker))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/notifications").header("Authorization", contributor))
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].matchActive").value(false))
                .andExpect(jsonPath("$[1].matchActive").value(false))
                .andExpect(jsonPath("$[0].message").value(NotificationService.MESSAGE));
        mockMvc.perform(get("/api/notifications").header("Authorization", seeker))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].matchActive").value(false))
                .andExpect(jsonPath("$[0].href").value("/seeker/searches/" + searchId));
    }

    @Test
    void allowsBothRolesAndRejectsAnonymousAndAdmin() throws Exception {
        String contributor = token("notify-role-contributor@example.com", "CONTRIBUTOR");
        String seeker = token("notify-role-seeker@example.com", "SEEKER");
        userService.createAdmin("Notify Admin", "notify-role-admin@example.com", "password1");
        String admin = login("notify-role-admin@example.com");

        mockMvc.perform(get("/api/notifications")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/notifications/unread-count")).andExpect(status().isUnauthorized());
        mockMvc.perform(patch("/api/notifications/1/read")).andExpect(status().isUnauthorized());
        mockMvc.perform(patch("/api/notifications/read-all")).andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/notifications").header("Authorization", contributor)).andExpect(status().isOk());
        mockMvc.perform(get("/api/notifications/unread-count").header("Authorization", seeker)).andExpect(status().isOk());
        mockMvc.perform(patch("/api/notifications/read-all").header("Authorization", contributor)).andExpect(status().isOk());

        mockMvc.perform(get("/api/notifications").header("Authorization", admin)).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/notifications/unread-count").header("Authorization", admin)).andExpect(status().isForbidden());
        mockMvc.perform(patch("/api/notifications/read-all").header("Authorization", admin)).andExpect(status().isForbidden());
    }

    private String token(String email, String role) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Notify Tester","email":"%s","password":"password1","role":"%s"}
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
