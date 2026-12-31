package com.metralens.controller;

import com.metralens.dto.InspectionDtos.*;
import com.metralens.entity.User;
import com.metralens.service.InspectionService;
import com.metralens.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inspections")
public class InspectionController {

    private final InspectionService inspectionService;
    private final UserService userService;

    public InspectionController(InspectionService inspectionService, UserService userService) {
        this.inspectionService = inspectionService;
        this.userService = userService;
    }

    @PostMapping
    public ResponseEntity<InspectionResponse> create(
            @Valid @RequestBody CreateInspectionRequest req,
            @AuthenticationPrincipal UserDetails principal
    ) {
        User currentUser = principal != null ? userService.getByEmail(principal.getUsername()) : null;
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(inspectionService.createInspection(req, currentUser));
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
            @Valid @RequestBody CreateRemarkRequest req,
            @AuthenticationPrincipal UserDetails principal
    ) {
        User currentUser = principal != null ? userService.getByEmail(principal.getUsername()) : null;
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(inspectionService.addRemark(id, req, currentUser));
    }
}
