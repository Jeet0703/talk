package com.metralens;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ImageUploadTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private static final byte[] MINIMAL_JPEG = new byte[]{(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0, 0x00, 0x10};
    private static final byte[] MINIMAL_PNG = new byte[]{(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A};

    @Test
    @WithMockUser(username = "inspector@metralens.gov.in", roles = {"INSPECTOR"})
    void uploadValidMultiAngleImagesAndRetrieveFile() throws Exception {
        String createdJson = mockMvc.perform(post("/api/inspections")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productName\":\"Classic Chips 100g\",\"categoryName\":\"Packaged Food\"}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        Long inspectionId = objectMapper.readTree(createdJson).get("id").asLong();

        MockMultipartFile frontImg = new MockMultipartFile("files", "front.jpg", "image/jpeg", MINIMAL_JPEG);
        MockMultipartFile backImg = new MockMultipartFile("files", "back.png", "image/png", MINIMAL_PNG);

        String uploadRes = mockMvc.perform(multipart("/api/inspections/" + inspectionId + "/images")
                        .file(frontImg)
                        .file(backImg)
                        .param("angles", "FRONT", "BACK")
                        .param("rotations", "0", "90"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$[0].angleType").value("FRONT"))
                .andExpect(jsonPath("$[1].angleType").value("BACK"))
                .andExpect(jsonPath("$[1].rotationDegrees").value(90))
                .andReturn().getResponse().getContentAsString();

        JsonNode arr = objectMapper.readTree(uploadRes);
        Long firstImgId = arr.get(0).get("id").asLong();

        mockMvc.perform(get("/api/inspections/" + inspectionId + "/images"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));

        mockMvc.perform(get("/api/inspections/" + inspectionId + "/images/" + firstImgId + "/file"))
                .andExpect(status().isOk())
                .andExpect(content().contentType("image/jpeg"));
    }

    @Test
    @WithMockUser(username = "inspector@metralens.gov.in", roles = {"INSPECTOR"})
    void rejectsSpoofedImageAndUnsupportedFileFormat() throws Exception {
        String createdJson = mockMvc.perform(post("/api/inspections")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productName\":\"Test Pack\"}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        Long inspectionId = objectMapper.readTree(createdJson).get("id").asLong();

        MockMultipartFile spoofedJpg = new MockMultipartFile("files", "fake.jpg", "image/jpeg", "NOT_A_JPEG".getBytes());
        mockMvc.perform(multipart("/api/inspections/" + inspectionId + "/images")
                        .file(spoofedJpg)
                        .param("angles", "FRONT"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").exists());

        MockMultipartFile pdfFile = new MockMultipartFile("files", "doc.pdf", "application/pdf", "%PDF-1.4".getBytes());
        mockMvc.perform(multipart("/api/inspections/" + inspectionId + "/images")
                        .file(pdfFile)
                        .param("angles", "FRONT"))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(username = "consumer@metralens.in", roles = {"CONSUMER"})
    void consumerCannotUploadToInspectorEndpoint() throws Exception {
        MockMultipartFile frontImg = new MockMultipartFile("files", "front.jpg", "image/jpeg", MINIMAL_JPEG);
        mockMvc.perform(multipart("/api/inspections/1/images")
                        .file(frontImg))
                .andExpect(status().isForbidden());
    }
}
