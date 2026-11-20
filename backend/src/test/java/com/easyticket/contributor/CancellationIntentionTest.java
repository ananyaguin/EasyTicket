package com.easyticket.contributor;

import java.time.LocalDate;

import com.easyticket.entity.CancellationIntention;
import com.easyticket.entity.User;
import com.easyticket.enums.CancellationReason;
import com.easyticket.enums.IntentionStatus;
import com.easyticket.enums.TicketStatus;
import com.easyticket.enums.TravelClass;
import com.easyticket.repository.CancellationIntentionRepository;
import com.easyticket.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class CancellationIntentionTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository users;

    @Autowired
    private CancellationIntentionRepository intentions;

    @Test
    void createsAndListsOnlyTheOwnersIntentions() throws Exception {
        String owner = token("intention-owner@example.com", "CONTRIBUTOR");
        String other = token("intention-other@example.com", "CONTRIBUTOR");
        String future = LocalDate.now().plusDays(3).toString();

        MvcResult created = mockMvc.perform(post("/api/contributor/intentions")
                        .header("Authorization", owner)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body("Mumbai Central", "New Delhi", future, "Sleeper")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.originStation").value("Mumbai Central"))
                .andExpect(jsonPath("$.destinationStation").value("New Delhi"))
                .andExpect(jsonPath("$.travelClass").value("Sleeper"))
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andExpect(jsonPath("$.email").doesNotExist())
                .andExpect(jsonPath("$.password").doesNotExist())
                .andReturn();
        String id = idOf(created);

        mockMvc.perform(post("/api/contributor/intentions")
                        .header("Authorization", other)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body("Howrah", "New Delhi", future, "AC 2 Tier")))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/contributor/intentions").header("Authorization", owner))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(Integer.parseInt(id)));

        mockMvc.perform(get("/api/contributor/intentions/" + id).header("Authorization", owner))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.trainNumber").value("12951"));

        mockMvc.perform(get("/api/contributor/intentions/" + id).header("Authorization", other))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Intention not found"));
    }

    @Test
    void rejectsInvalidJourneyDetails() throws Exception {
        String token = token("intention-invalid@example.com", "CONTRIBUTOR");
        String past = LocalDate.now().minusDays(1).toString();
        String future = LocalDate.now().plusDays(2).toString();

        mockMvc.perform(post("/api/contributor/intentions")
                        .header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body("Pune", "Mumbai Central", past, "Sleeper")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("journeyDate: Journey date must be in the future"));

        mockMvc.perform(post("/api/contributor/intentions")
                        .header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body("Pune", "pune", future, "Sleeper")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Origin and destination must be different"));

        mockMvc.perform(post("/api/contributor/intentions")
                        .header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body("Pune", "Mumbai Central", future, "First Class")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Travel class is not valid"));
    }

    @Test
    void withdrawsOnceAndExpiresPastDates() throws Exception {
        String token = token("intention-withdraw@example.com", "CONTRIBUTOR");
        String future = LocalDate.now().plusDays(4).toString();
        MvcResult created = mockMvc.perform(post("/api/contributor/intentions")
                        .header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body("Chennai Central", "Bengaluru City", future, "Chair Car")))
                .andExpect(status().isCreated())
                .andReturn();
        String id = idOf(created);

        mockMvc.perform(patch("/api/contributor/intentions/" + id + "/withdraw").header("Authorization", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("WITHDRAWN"));
        mockMvc.perform(patch("/api/contributor/intentions/" + id + "/withdraw").header("Authorization", token))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("This intention is already withdrawn"));

        User owner = users.findByEmail("intention-withdraw@example.com").orElseThrow();
        CancellationIntention expired = new CancellationIntention();
        expired.setContributor(owner);
        expired.setOriginStation("Ahmedabad");
        expired.setDestinationStation("Mumbai Central");
        expired.setJourneyDate(LocalDate.now().minusDays(1));
        expired.setTrainNumber("12902");
        expired.setTravelClass(TravelClass.AC_3_TIER);
        expired.setTicketStatus(TicketStatus.CANCELLATION_PLANNED);
        expired.setCancellationReason(CancellationReason.OTHER);
        expired.setStatus(IntentionStatus.ACTIVE);
        Long expiredId = intentions.save(expired).getId();

        mockMvc.perform(get("/api/contributor/intentions/" + expiredId).header("Authorization", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EXPIRED"));
        mockMvc.perform(patch("/api/contributor/intentions/" + expiredId + "/withdraw").header("Authorization", token))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("An expired intention cannot be withdrawn"));
    }

    @Test
    void rejectsSeekerAndAnonymousAccess() throws Exception {
        String seeker = token("intention-seeker@example.com", "SEEKER");
        String future = LocalDate.now().plusDays(5).toString();

        mockMvc.perform(post("/api/contributor/intentions")
                        .header("Authorization", seeker)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body("Surat", "Mumbai Central", future, "Sleeper")))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/contributor/intentions"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/contributor/intentions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body("Surat", "Mumbai Central", future, "Sleeper")))
                .andExpect(status().isUnauthorized());
    }

    private String token(String email, String role) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Intention Tester","email":"%s","password":"password1","role":"%s"}
                                """.formatted(email, role)))
                .andExpect(status().isCreated())
                .andReturn();
        String body = result.getResponse().getContentAsString();
        int start = body.indexOf("\"token\":\"") + 9;
        return "Bearer " + body.substring(start, body.indexOf('"', start));
    }

    private static String body(String origin, String destination, String date, String travelClass) {
        return """
                {"originStation":"%s","destinationStation":"%s","journeyDate":"%s","trainNumber":"12951","trainName":"Mumbai Rajdhani","travelClass":"%s","ticketStatus":"Cancellation planned","cancellationReason":"Change of plans"}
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
