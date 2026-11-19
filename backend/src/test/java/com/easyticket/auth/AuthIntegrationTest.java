package com.easyticket.auth;

import java.time.Instant;

import com.easyticket.entity.User;
import com.easyticket.enums.UserRole;
import com.easyticket.repository.UserRepository;
import com.easyticket.security.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class AuthIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository users;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @Test
    void registersContributorAndStoresBcryptPassword() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Asha Contributor","email":" Asha@Example.com ","password":"password1","role":"CONTRIBUTOR"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.email").value("asha@example.com"))
                .andExpect(jsonPath("$.user.fullName").value("Asha Contributor"))
                .andExpect(jsonPath("$.user.role").value("CONTRIBUTOR"))
                .andExpect(jsonPath("$.user.password").doesNotExist())
                .andExpect(jsonPath("$.password").doesNotExist());

        User saved = users.findByEmail("asha@example.com").orElseThrow();
        assertThat(saved.getPassword()).startsWith("$2");
        assertThat(saved.getPassword()).isNotEqualTo("password1");
        assertThat(passwordEncoder.matches("password1", saved.getPassword())).isTrue();
    }

    @Test
    void rejectsDuplicateEmail() throws Exception {
        register("seeker@example.com", "SEEKER");
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Other","email":"SEEKER@example.com","password":"password1","role":"SEEKER"}
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("An account with this email already exists"));
        assertThat(users.findByEmail("seeker@example.com")).isPresent();
    }

    @Test
    void rejectsPublicAdminRegistration() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Root","email":"root@example.com","password":"password1","role":"ADMIN"}
                                """))
                .andExpect(status().isForbidden());
        assertThat(users.findByEmail("root@example.com")).isEmpty();
    }

    @Test
    void logsInAndReadsTheDatabaseProfile() throws Exception {
        register("login@example.com", "CONTRIBUTOR");
        MvcResult login = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"Login@Example.com","password":"password1"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.password").doesNotExist())
                .andReturn();
        String token = token(login);

        User saved = users.findByEmail("login@example.com").orElseThrow();
        saved.setFullName("Name From Database");
        users.saveAndFlush(saved);

        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("login@example.com"))
                .andExpect(jsonPath("$.fullName").value("Name From Database"))
                .andExpect(jsonPath("$.id").value(saved.getId()))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    void rejectsIncorrectPassword() throws Exception {
        register("wrong-pass@example.com", "SEEKER");
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"wrong-pass@example.com","password":"not-the-password"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("Email or password is incorrect"));
    }

    @Test
    void rejectsInvalidExpiredAndRevokedTokens() throws Exception {
        String token = register("token-user@example.com", "CONTRIBUTOR");
        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer not-a-jwt"))
                .andExpect(status().isUnauthorized());

        User saved = users.findByEmail("token-user@example.com").orElseThrow();
        String expired = jwtService.issue(saved, Instant.now().minusSeconds(60)).value();
        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + expired))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/auth/logout").header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void enforcesRolesFromTheDatabase() throws Exception {
        String token = register("role-user@example.com", "CONTRIBUTOR");
        mockMvc.perform(get("/api/contributor/session").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/seeker/session").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/admin/session").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        User saved = users.findByEmail("role-user@example.com").orElseThrow();
        saved.setRole(UserRole.SEEKER);
        users.saveAndFlush(saved);

        mockMvc.perform(get("/api/contributor/session").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/seeker/session").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("SEEKER"));
    }

    @Test
    void loginResponseDoesNotEchoThePassword() throws Exception {
        register("quiet@example.com", "SEEKER");
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"quiet@example.com","password":"password1"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token", not(containsString("password1"))));
    }

    private String register(String email, String role) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Test User","email":"%s","password":"password1","role":"%s"}
                                """.formatted(email, role)))
                .andExpect(status().isCreated())
                .andReturn();
        return token(result);
    }

    private static String token(MvcResult result) throws Exception {
        String body = result.getResponse().getContentAsString();
        int start = body.indexOf("\"token\":\"") + 9;
        return body.substring(start, body.indexOf('"', start));
    }
}
