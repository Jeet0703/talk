package com.metralens;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class MetralensPhase3Tests {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void healthEndpointReportsUpAndDatabaseValid() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.service").value("metralens-backend"))
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.dbValid").value(true));
    }

    @Test
    @WithMockUser(username = "inspector@metralens.gov.in", roles = {"INSPECTOR"})
    void categoriesSeededAndReadableByAuthenticatedUser() throws Exception {
        mockMvc.perform(get("/api/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").exists());
    }

    @Test
    @WithMockUser(username = "inspector@metralens.gov.in", roles = {"INSPECTOR"})
    void inspectionLifecycleCreateGetRemarkAndValidation() throws Exception {
        mockMvc.perform(post("/api/inspections")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productName\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").exists());

        String createResponse = mockMvc.perform(post("/api/inspections")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productName\":\"Masala Oats 500g\",\"brandName\":\"HarvestCare\",\"categoryName\":\"Packaged Food\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.inspectionCode").exists())
                .andExpect(jsonPath("$.status").value("DRAFT"))
                .andReturn()
                .getResponse()
                .getContentAsString();

        String idPart = createResponse.replaceAll(".*\"id\":(\\d+).*", "$1");

        mockMvc.perform(get("/api/inspections/" + idPart))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.productName").value("Masala Oats 500g"));

        mockMvc.perform(post("/api/inspections/" + idPart + "/remarks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"remark\":\"Front panel verified visually.\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.remark").value("Front panel verified visually."));
    }
}
