package com.metralens.controller;

import com.metralens.dto.InspectionDtos.*;
import com.metralens.service.InspectionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inspections")
public class InspectionController {

    private final InspectionService inspectionService;

    public InspectionController(InspectionService inspectionService) {
        this.inspectionService = inspectionService;
    }

    @PostMapping
    public ResponseEntity<InspectionResponse> create(@Valid @RequestBody CreateInspectionRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(inspectionService.createInspection(req, null));
    }

    @GetMapping
    public List<InspectionResponse> list() {
        return inspectionService.listInspections();
    }

    @GetMapping("/{id}")
    public InspectionResponse get(@PathVariable Long id) {
        return inspectionService.getInspection(id);
    }

    @PutMapping("/{id}")
    public InspectionResponse update(@PathVariable Long id, @RequestBody UpdateInspectionRequest req) {
        return inspectionService.updateInspection(id, req);
    }

    @PostMapping("/{id}/remarks")
    public ResponseEntity<RemarkSummary> addRemark(
            @PathVariable Long id,
            @Valid @RequestBody CreateRemarkRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(inspectionService.addRemark(id, req, null));
    }
}
