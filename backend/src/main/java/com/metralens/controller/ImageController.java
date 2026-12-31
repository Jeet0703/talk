package com.metralens.controller;

import com.metralens.dto.InspectionDtos.ImageSummary;
import com.metralens.service.ImageStorageService;
import com.metralens.service.ImageStorageService.LoadedImageResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/inspections/{id}/images")
public class ImageController {

    private final ImageStorageService imageStorageService;

    public ImageController(ImageStorageService imageStorageService) {
        this.imageStorageService = imageStorageService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<List<ImageSummary>> uploadImages(
            @PathVariable Long id,
            @RequestParam("files") List<MultipartFile> files,
            @RequestParam(value = "angles", required = false) List<String> angles,
            @RequestParam(value = "rotations", required = false) List<Integer> rotations
    ) {
        List<ImageSummary> saved = imageStorageService.storeInspectionImages(id, files, angles, rotations);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping
    public List<ImageSummary> listImages(@PathVariable Long id) {
        return imageStorageService.listInspectionImages(id);
    }

    @GetMapping("/{imageId}/file")
    public ResponseEntity<Resource> getImageFile(
            @PathVariable Long id,
            @PathVariable Long imageId
    ) {
        LoadedImageResource loaded = imageStorageService.loadImageFile(id, imageId);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(loaded.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + loaded.filename() + "\"")
                .body(loaded.resource());
    }
}
