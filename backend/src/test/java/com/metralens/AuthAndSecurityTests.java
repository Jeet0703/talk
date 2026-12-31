package com.metralens;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthAndSecurityTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String loginAndGetToken(String email, String password) throws Exception {
        String body = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").exists())
                .andReturn()
                .getResponse()
                .getContentAsString();
        JsonNode node = objectMapper.readTree(body);
        return node.get("token").asText();
    }

    @Test
    void registerLoginAndPreventAdminSelfEscalation() throws Exception {
        // Admin self-registration must be rejected
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"Rogue Admin\",\"email\":\"rogue@test.in\",\"password\":\"StrongPass123\",\"role\":\"ADMIN\"}"))
                .andExpect(status().isBadRequest());

        // Consumer registration succeeds without leaking passwordHash
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"Riya Verma\",\"email\":\"riya@test.in\",\"password\":\"StrongPass123\",\"role\":\"CONSUMER\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value("riya@test.in"))
                .andExpect(jsonPath("$.role").value("CONSUMER"))
                .andExpect(content().string(not(containsString("passwordHash"))));

        // Duplicate email fails
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"Riya Duplicate\",\"email\":\"riya@test.in\",\"password\":\"StrongPass123\"}"))
                .andExpect(status().isBadRequest());

        // Login with registered credentials succeeds
        String token = loginAndGetToken("riya@test.in", "StrongPass123");

        // Profile accessible with valid JWT
        mockMvc.perform(get("/api/users/profile")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("riya@test.in"));
    }

    @Test
    void unauthenticatedAndRoleBasedAuthorizationEnforced() throws Exception {
        // Unauthenticated requests get 401
        mockMvc.perform(get("/api/inspections"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/users"))
                .andExpect(status().isUnauthorized());

        String consumerToken = loginAndGetToken("consumer@metralens.in", "Consumer@1234");
        String inspectorToken = loginAndGetToken("inspector@metralens.gov.in", "Inspector@1234");
        String adminToken = loginAndGetToken("admin@metralens.gov.in", "Admin@1234");

        // Consumer cannot access inspector or admin endpoints
        mockMvc.perform(get("/api/inspections")
                        .header("Authorization", "Bearer " + consumerToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/users")
                        .header("Authorization", "Bearer " + consumerToken))
                .andExpect(status().isForbidden());

        // Inspector can create inspections, but cannot list all users
        mockMvc.perform(post("/api/inspections")
                        .header("Authorization", "Bearer " + inspectorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productName\":\"AquaPure Water 1L\",\"brandName\":\"AquaPure\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.inspectorName").value("Senior LM Inspector"));

        mockMvc.perform(get("/api/users")
                        .header("Authorization", "Bearer " + inspectorToken))
                .andExpect(status().isForbidden());

        // Admin can list all users
        mockMvc.perform(get("/api/users")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].email").exists());
    }
}
