package com.easyticket.seeker;

import java.time.LocalDate;

import com.easyticket.entity.JourneySearch;
import com.easyticket.entity.User;
import com.easyticket.enums.SearchStatus;
import com.easyticket.enums.TravelClass;
import com.easyticket.repository.JourneySearchRepository;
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
class JourneySearchTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository users;

    @Autowired
    private JourneySearchRepository searches;

    @Test
    void createsAndListsOnlyTheOwnersSearches() throws Exception {
        String owner = token("search-owner@example.com", "SEEKER");
        String other = token("search-other@example.com", "SEEKER");
        String today = LocalDate.now().toString();

        MvcResult created = mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", owner)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body("Mumbai Central", "New Delhi", today, "Sleeper")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.originStation").value("Mumbai Central"))
                .andExpect(jsonPath("$.destinationStation").value("New Delhi"))
                .andExpect(jsonPath("$.travelClass").value("Sleeper"))
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andExpect(jsonPath("$.email").doesNotExist())
                .andExpect(jsonPath("$.password").doesNotExist())
                .andReturn();
        String id = idOf(created);

        mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", other)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body("Howrah", "New Delhi", today, "AC 2 Tier")))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/seeker/searches").header("Authorization", owner))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(Integer.parseInt(id)));

        mockMvc.perform(get("/api/seeker/searches/" + id).header("Authorization", owner))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.journeyDate").value(today));

        mockMvc.perform(get("/api/seeker/searches/" + id).header("Authorization", other))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Search not found"));
    }

    @Test
    void rejectsInvalidJourneyDetails() throws Exception {
        String token = token("search-invalid@example.com", "SEEKER");
        String past = LocalDate.now().minusDays(1).toString();
        String future = LocalDate.now().plusDays(2).toString();

        mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body("Pune", "Mumbai Central", past, "Sleeper")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("journeyDate: Journey date must be today or in the future"));

        mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body("Pune", "pune", future, "Sleeper")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Origin and destination must be different"));

        mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body("Pune", "Mumbai Central", future, "First Class")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Travel class is not valid"));
    }

    @Test
    void cancelsOnceAndExpiresPastDates() throws Exception {
        String token = token("search-cancel@example.com", "SEEKER");
        String future = LocalDate.now().plusDays(4).toString();
        MvcResult created = mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body("Chennai Central", "Bengaluru City", future, "Chair Car")))
                .andExpect(status().isCreated())
                .andReturn();
        String id = idOf(created);

        mockMvc.perform(patch("/api/seeker/searches/" + id + "/cancel").header("Authorization", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));
        mockMvc.perform(patch("/api/seeker/searches/" + id + "/cancel").header("Authorization", token))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("This search is already cancelled"));

        User owner = users.findByEmail("search-cancel@example.com").orElseThrow();
        JourneySearch expired = new JourneySearch();
        expired.setSeeker(owner);
        expired.setOriginStation("Ahmedabad");
        expired.setDestinationStation("Mumbai Central");
        expired.setJourneyDate(LocalDate.now().minusDays(1));
        expired.setTravelClass(TravelClass.AC_3_TIER);
        expired.setStatus(SearchStatus.ACTIVE);
        Long expiredId = searches.save(expired).getId();

        mockMvc.perform(get("/api/seeker/searches/" + expiredId).header("Authorization", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EXPIRED"));
        mockMvc.perform(patch("/api/seeker/searches/" + expiredId + "/cancel").header("Authorization", token))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("An expired search cannot be cancelled"));
    }

    @Test
    void rejectsContributorAndAnonymousAccess() throws Exception {
        String contributor = token("search-contributor@example.com", "CONTRIBUTOR");
        String future = LocalDate.now().plusDays(5).toString();

        mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", contributor)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body("Surat", "Mumbai Central", future, "Sleeper")))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/seeker/searches"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/seeker/searches")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body("Surat", "Mumbai Central", future, "Sleeper")))
                .andExpect(status().isUnauthorized());
    }

    private String token(String email, String role) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Search Tester","email":"%s","password":"password1","role":"%s"}
                                """.formatted(email, role)))
                .andExpect(status().isCreated())
                .andReturn();
        String body = result.getResponse().getContentAsString();
        int start = body.indexOf("\"token\":\"") + 9;
        return "Bearer " + body.substring(start, body.indexOf('"', start));
    }

    private static String body(String origin, String destination, String date, String travelClass) {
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
