package com.easyticket.matching;

import java.time.LocalDate;

import com.easyticket.entity.CancellationIntention;
import com.easyticket.entity.JourneySearch;
import com.easyticket.entity.User;
import com.easyticket.enums.CancellationReason;
import com.easyticket.enums.IntentionStatus;
import com.easyticket.enums.SearchStatus;
import com.easyticket.enums.TicketStatus;
import com.easyticket.enums.TravelClass;
import com.easyticket.repository.CancellationIntentionRepository;
import com.easyticket.repository.JourneySearchRepository;
import com.easyticket.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class MatchingTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository users;

    @Autowired
    private CancellationIntentionRepository intentions;

    @Autowired
    private JourneySearchRepository searches;

    @Test
    void matchesTheSameRouteAndKeepsOneResultPerPair() throws Exception {
        String contributor = token("match-owner-contributor@example.com", "CONTRIBUTOR");
        String seeker = token("match-owner-seeker@example.com", "SEEKER");
        String otherSeeker = token("match-other-seeker@example.com", "SEEKER");
        String otherContributor = token("match-other-contributor@example.com", "CONTRIBUTOR");
        String date = LocalDate.now().plusDays(6).toString();

        String intentionId = idOf(mockMvc.perform(post("/api/contributor/intentions")
                        .header("Authorization", contributor)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(intention("Mumbai Central", "New Delhi", date, "Sleeper")))
                .andExpect(status().isCreated())
                .andReturn());
        String searchId = idOf(mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", seeker)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(search("mumbai central", "new delhi", date, "Sleeper")))
                .andExpect(status().isCreated())
                .andReturn());
        CancellationIntention stored = intentions.findById(Long.valueOf(intentionId)).orElseThrow();
        stored.setOriginStation("  Mumbai Central  ");
        stored.setDestinationStation("  New Delhi  ");
        intentions.save(stored);

        String otherSearchId = idOf(mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", otherSeeker)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(search("Mumbai Central", "New Delhi", date, "Sleeper")))
                .andExpect(status().isCreated())
                .andReturn());

        String matchId = intentionId + "-" + searchId;
        mockMvc.perform(get("/api/seeker/matches").header("Authorization", seeker))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(matchId))
                .andExpect(jsonPath("$[0].status").value("POTENTIAL"))
                .andExpect(jsonPath("$[0].travelClass").value("Sleeper"))
                .andExpect(jsonPath("$[0].email").doesNotExist())
                .andExpect(jsonPath("$[0].phone").doesNotExist())
                .andExpect(jsonPath("$[0].password").doesNotExist());
        mockMvc.perform(get("/api/seeker/matches").header("Authorization", seeker))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(matchId));
        mockMvc.perform(get("/api/seeker/matches/" + matchId).header("Authorization", seeker))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.trainNumber").value("12951"));
        mockMvc.perform(get("/api/seeker/matches/" + intentionId + "-" + otherSearchId).header("Authorization", seeker))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Match not found"));

        mockMvc.perform(get("/api/seeker/matches").header("Authorization", otherSeeker))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(intentionId + "-" + otherSearchId));

        mockMvc.perform(get("/api/contributor/matches").header("Authorization", contributor))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].intentionId").value(Integer.parseInt(intentionId)))
                .andExpect(jsonPath("$[0].matchCount").value(2))
                .andExpect(jsonPath("$[0].email").doesNotExist())
                .andExpect(jsonPath("$[0].seekerId").doesNotExist());
        mockMvc.perform(get("/api/contributor/matches").header("Authorization", otherContributor))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void ignoresDifferentRouteDateAndClass() throws Exception {
        String contributor = token("match-rules-contributor@example.com", "CONTRIBUTOR");
        String seeker = token("match-rules-seeker@example.com", "SEEKER");
        String date = LocalDate.now().plusDays(7).toString();
        String otherDate = LocalDate.now().plusDays(8).toString();

        mockMvc.perform(post("/api/contributor/intentions")
                        .header("Authorization", contributor)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(intention("Pune", "Mumbai Central", date, "AC 3 Tier")))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", seeker)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(search("Pune", "Mumbai Central", date, "AC 3 Tier")))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", seeker)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(search("Mumbai", "Mumbai Central", date, "AC 3 Tier")))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", seeker)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(search("Pune", "Mumbai Central", otherDate, "AC 3 Tier")))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", seeker)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(search("Pune", "Mumbai Central", date, "Chair Car")))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/seeker/matches").header("Authorization", seeker))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].originStation").value("Pune"))
                .andExpect(jsonPath("$[0].journeyDate").value(date))
                .andExpect(jsonPath("$[0].travelClass").value("AC 3 Tier"));
    }

    @Test
    void dropsWithdrawnCancelledAndExpiredRecords() throws Exception {
        String contributor = token("match-life-contributor@example.com", "CONTRIBUTOR");
        String seeker = token("match-life-seeker@example.com", "SEEKER");
        String date = LocalDate.now().plusDays(9).toString();

        String keptIntention = idOf(mockMvc.perform(post("/api/contributor/intentions")
                        .header("Authorization", contributor)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(intention("Chennai Central", "Bengaluru City", date, "Chair Car")))
                .andExpect(status().isCreated())
                .andReturn());
        String keptSearch = idOf(mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", seeker)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(search("Chennai Central", "Bengaluru City", date, "Chair Car")))
                .andExpect(status().isCreated())
                .andReturn());

        String withdrawnIntention = idOf(mockMvc.perform(post("/api/contributor/intentions")
                        .header("Authorization", contributor)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(intention("Howrah", "New Delhi", date, "Sleeper")))
                .andExpect(status().isCreated())
                .andReturn());
        String withdrawnSearch = idOf(mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", seeker)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(search("Howrah", "New Delhi", date, "Sleeper")))
                .andExpect(status().isCreated())
                .andReturn());
        mockMvc.perform(patch("/api/contributor/intentions/" + withdrawnIntention + "/withdraw")
                        .header("Authorization", contributor))
                .andExpect(status().isOk());

        String cancelledIntention = idOf(mockMvc.perform(post("/api/contributor/intentions")
                        .header("Authorization", contributor)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(intention("Ahmedabad", "Surat", date, "AC 2 Tier")))
                .andExpect(status().isCreated())
                .andReturn());
        String cancelledSearch = idOf(mockMvc.perform(post("/api/seeker/searches")
                        .header("Authorization", seeker)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(search("Ahmedabad", "Surat", date, "AC 2 Tier")))
                .andExpect(status().isCreated())
                .andReturn());
        mockMvc.perform(patch("/api/seeker/searches/" + cancelledSearch + "/cancel").header("Authorization", seeker))
                .andExpect(status().isOk());

        User owner = users.findByEmail("match-life-contributor@example.com").orElseThrow();
        User seekerUser = users.findByEmail("match-life-seeker@example.com").orElseThrow();
        CancellationIntention expiredIntention = intentionRow(owner, LocalDate.now().minusDays(1));
        JourneySearch expiredSearch = searchRow(seekerUser, LocalDate.now().minusDays(1));
        intentions.save(expiredIntention);
        searches.save(expiredSearch);

        mockMvc.perform(get("/api/seeker/matches").header("Authorization", seeker))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(keptIntention + "-" + keptSearch));
        mockMvc.perform(get("/api/seeker/matches/" + withdrawnIntention + "-" + withdrawnSearch)
                        .header("Authorization", seeker))
                .andExpect(status().isNotFound());
        mockMvc.perform(get("/api/seeker/matches/" + cancelledIntention + "-" + cancelledSearch)
                        .header("Authorization", seeker))
                .andExpect(status().isNotFound());
        mockMvc.perform(get("/api/contributor/matches").header("Authorization", contributor))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[?(@.intentionId == " + keptIntention + ")].matchCount", hasItem(1)))
                .andExpect(jsonPath("$[?(@.intentionId == " + cancelledIntention + ")].matchCount", hasItem(0)));
    }

    @Test
    void rejectsAnonymousAndWrongRole() throws Exception {
        String contributor = token("match-role-contributor@example.com", "CONTRIBUTOR");
        String seeker = token("match-role-seeker@example.com", "SEEKER");

        mockMvc.perform(get("/api/seeker/matches")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/contributor/matches")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/seeker/matches").header("Authorization", contributor))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/contributor/matches").header("Authorization", seeker))
                .andExpect(status().isForbidden());
    }

    private CancellationIntention intentionRow(User contributor, LocalDate date) {
        CancellationIntention intention = new CancellationIntention();
        intention.setContributor(contributor);
        intention.setOriginStation("Jaipur");
        intention.setDestinationStation("Delhi");
        intention.setJourneyDate(date);
        intention.setTrainNumber("12957");
        intention.setTravelClass(TravelClass.SLEEPER);
        intention.setTicketStatus(TicketStatus.CANCELLATION_PLANNED);
        intention.setCancellationReason(CancellationReason.OTHER);
        intention.setStatus(IntentionStatus.ACTIVE);
        return intention;
    }

    private JourneySearch searchRow(User seeker, LocalDate date) {
        JourneySearch search = new JourneySearch();
        search.setSeeker(seeker);
        search.setOriginStation("Jaipur");
        search.setDestinationStation("Delhi");
        search.setJourneyDate(date);
        search.setTravelClass(TravelClass.SLEEPER);
        search.setStatus(SearchStatus.ACTIVE);
        return search;
    }

    private String token(String email, String role) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Match Tester","email":"%s","password":"password1","role":"%s"}
                                """.formatted(email, role)))
                .andExpect(status().isCreated())
                .andReturn();
        String body = result.getResponse().getContentAsString();
        int start = body.indexOf("\"token\":\"") + 9;
        return "Bearer " + body.substring(start, body.indexOf('"', start));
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
