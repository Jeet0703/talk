package com.metralens.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "compliance_results")
public class ComplianceResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "inspection_id", nullable = false)
    private Inspection inspection;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "rule_id", nullable = false)
    @JsonIgnore
    private ComplianceRule rule;

    @Column(name = "rule_code", nullable = false, length = 64)
    private String ruleCode;

    @Column(name = "rule_title", nullable = false, length = 200)
    private String ruleTitle;

    @Column(name = "legal_provision_reference", length = 200)
    private String legalProvisionReference;

    @Column(nullable = false, length = 32)
    private String status;

    @Column(name = "extracted_value", columnDefinition = "TEXT")
    private String extractedValue;

    @Column(name = "expected_requirement", length = 500)
    private String expectedRequirement;

    @Column(length = 500)
    private String reason;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "evidence_image_id")
    @JsonIgnore
    private UploadedImage evidenceImage;

    @Column(name = "evidence_image_angle", length = 24)
    private String evidenceImageAngle;

    @Column(name = "evaluated_at", nullable = false, updatable = false)
    private Instant evaluatedAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Inspection getInspection() { return inspection; }
    public void setInspection(Inspection inspection) { this.inspection = inspection; }

    public ComplianceRule getRule() { return rule; }
    public void setRule(ComplianceRule rule) { this.rule = rule; }

    public String getRuleCode() { return ruleCode; }
    public void setRuleCode(String ruleCode) { this.ruleCode = ruleCode; }

    public String getRuleTitle() { return ruleTitle; }
    public void setRuleTitle(String ruleTitle) { this.ruleTitle = ruleTitle; }

    public String getLegalProvisionReference() { return legalProvisionReference; }
    public void setLegalProvisionReference(String legalProvisionReference) { this.legalProvisionReference = legalProvisionReference; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getExtractedValue() { return extractedValue; }
    public void setExtractedValue(String extractedValue) { this.extractedValue = extractedValue; }

    public String getExpectedRequirement() { return expectedRequirement; }
    public void setExpectedRequirement(String expectedRequirement) { this.expectedRequirement = expectedRequirement; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public UploadedImage getEvidenceImage() { return evidenceImage; }
    public void setEvidenceImage(UploadedImage evidenceImage) { this.evidenceImage = evidenceImage; }

    public String getEvidenceImageAngle() { return evidenceImageAngle; }
    public void setEvidenceImageAngle(String evidenceImageAngle) { this.evidenceImageAngle = evidenceImageAngle; }

    public Instant getEvaluatedAt() { return evaluatedAt; }
    public void setEvaluatedAt(Instant evaluatedAt) { this.evaluatedAt = evaluatedAt; }
}
