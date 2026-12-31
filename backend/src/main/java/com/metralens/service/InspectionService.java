package com.metralens.service;

import com.metralens.dto.InspectionDtos.*;
import com.metralens.entity.*;
import com.metralens.exception.ResourceNotFoundException;
import com.metralens.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.Year;
import java.util.List;
import java.util.UUID;

@Service
public class InspectionService {

    private final InspectionRepository inspectionRepo;
    private final ProductRepository productRepo;
    private final ProductCategoryRepository categoryRepo;
    private final InspectorRemarkRepository remarkRepo;

    public InspectionService(
            InspectionRepository inspectionRepo,
            ProductRepository productRepo,
            ProductCategoryRepository categoryRepo,
            InspectorRemarkRepository remarkRepo
    ) {
        this.inspectionRepo = inspectionRepo;
        this.productRepo = productRepo;
        this.categoryRepo = categoryRepo;
        this.remarkRepo = remarkRepo;
    }

    @Transactional
    public InspectionResponse createInspection(CreateInspectionRequest req, User currentUser) {
        ProductCategory category = null;
        if (req.getCategoryName() != null && !req.getCategoryName().isBlank()) {
            category = categoryRepo.findByNameIgnoreCase(req.getCategoryName().trim())
                    .orElseGet(() -> categoryRepo.save(
                            new ProductCategory(req.getCategoryName().trim(), "Custom commodity category")
                    ));
        }

        Product product = new Product();
        product.setProductName(req.getProductName().trim());
        product.setBrandName(req.getBrandName() != null ? req.getBrandName().trim() : null);
        product.setCategory(category);
        product.setSkuOrBarcode(req.getSkuOrBarcode() != null ? req.getSkuOrBarcode().trim() : null);
        product.setImportedProduct(req.isImportedProduct());
        product = productRepo.save(product);

        Inspection inspection = new Inspection();
        inspection.setInspectionCode(generateInspectionCode());
        inspection.setProduct(product);
        inspection.setInspector(currentUser);
        inspection.setStatus("DRAFT");
        inspection.setPreliminaryStatus("NEEDS_REVIEW");
        inspection.setLocationNotes(req.getLocationNotes());
        inspection = inspectionRepo.save(inspection);

        return toResponse(inspection);
    }

    @Transactional(readOnly = true)
    public List<InspectionResponse> listInspections() {
        return inspectionRepo.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public InspectionResponse getInspection(Long id) {
        Inspection inspection = inspectionRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Inspection not found with id: " + id));
        return toResponse(inspection);
    }

    @Transactional
    public InspectionResponse updateInspection(Long id, UpdateInspectionRequest req) {
        Inspection inspection = inspectionRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Inspection not found with id: " + id));

        if (req.getStatus() != null) inspection.setStatus(req.getStatus());
        if (req.getPreliminaryStatus() != null) inspection.setPreliminaryStatus(req.getPreliminaryStatus());
        if (req.getFinalStatus() != null) inspection.setFinalStatus(req.getFinalStatus());
        if (req.getLocationNotes() != null) inspection.setLocationNotes(req.getLocationNotes());
        if (Boolean.TRUE.equals(req.getReviewed())) {
            inspection.setReviewed(true);
            inspection.setStatus("FINALIZED");
            inspection.setFinalizedAt(Instant.now());
        }

        return toResponse(inspectionRepo.save(inspection));
    }

    @Transactional
    public RemarkSummary addRemark(Long inspectionId, CreateRemarkRequest req, User currentUser) {
        Inspection inspection = inspectionRepo.findById(inspectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Inspection not found with id: " + inspectionId));
        InspectorRemark remark = new InspectorRemark();
        remark.setInspection(inspection);
        remark.setInspector(currentUser);
        remark.setRemark(req.getRemark().trim());
        remark = remarkRepo.save(remark);
        return new RemarkSummary(
                remark.getId(),
                remark.getRemark(),
                currentUser != null ? currentUser.getFullName() : "Inspector",
                remark.getCreatedAt()
        );
    }

    public InspectionResponse toResponse(Inspection insp) {
        Product p = insp.getProduct();
        List<ImageSummary> imageSummaries = insp.getImages().stream()
                .map(img -> new ImageSummary(
                        img.getId(),
                        img.getAngleType(),
                        img.getOriginalFilename(),
                        img.getFileSizeBytes(),
                        img.getRotationDegrees(),
                        img.getUploadedAt()
                ))
                .toList();

        List<RemarkSummary> remarks = remarkRepo.findByInspectionIdOrderByCreatedAtDesc(insp.getId()).stream()
                .map(r -> new RemarkSummary(
                        r.getId(),
                        r.getRemark(),
                        r.getInspector() != null ? r.getInspector().getFullName() : "Inspector",
                        r.getCreatedAt()
                ))
                .toList();

        return new InspectionResponse(
                insp.getId(),
                insp.getInspectionCode(),
                p.getProductName(),
                p.getBrandName(),
                p.getCategory() != null ? p.getCategory().getName() : null,
                p.getSkuOrBarcode(),
                p.isImportedProduct(),
                insp.getStatus(),
                insp.getPreliminaryStatus(),
                insp.getFinalStatus(),
                insp.isReviewed(),
                insp.getLocationNotes(),
                insp.getInspector() != null ? insp.getInspector().getFullName() : null,
                insp.getCreatedAt(),
                insp.getFinalizedAt(),
                imageSummaries,
                remarks
        );
    }

    private String generateInspectionCode() {
        String suffix = UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        return "ML-" + Year.now().getValue() + "-" + suffix;
    }
}
