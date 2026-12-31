package com.metralens.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(
    name = "extracted_declarations",
    uniqueConstraints = @UniqueConstraint(columnNames = {"inspection_id", "field_name"})
)
public class ExtractedDeclaration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "inspection_id", nullable = false)
    private Inspection inspection;

    @Column(name = "field_name", nullable = false, length = 80)
    private String fieldName;

    @Column(name = "extracted_value", columnDefinition = "TEXT")
    private String extractedValue;

    @Column(name = "verified_value", columnDefinition = "TEXT")
    private String verifiedValue;

    @Column(precision = 5, scale = 2)
    private BigDecimal confidence;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "source_image_id")
    @JsonIgnore
    private UploadedImage sourceImage;

    @Column(name = "source_angle", length = 24)
    private String sourceAngle;

    @Column(name = "extraction_status", nullable = false, length = 32)
    private String extractionStatus = "UNCERTAIN";

    @Column(name = "verified_by_human", nullable = false)
    private boolean verifiedByHuman = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PreUpdate
    public void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Inspection getInspection() { return inspection; }
    public void setInspection(Inspection inspection) { this.inspection = inspection; }

    public String getFieldName() { return fieldName; }
    public void setFieldName(String fieldName) { this.fieldName = fieldName; }

    public String getExtractedValue() { return extractedValue; }
    public void setExtractedValue(String extractedValue) { this.extractedValue = extractedValue; }

    public String getVerifiedValue() { return verifiedValue; }
    public void setVerifiedValue(String verifiedValue) { this.verifiedValue = verifiedValue; }

    public BigDecimal getConfidence() { return confidence; }
    public void setConfidence(BigDecimal confidence) { this.confidence = confidence; }

    public UploadedImage getSourceImage() { return sourceImage; }
    public void setSourceImage(UploadedImage sourceImage) { this.sourceImage = sourceImage; }

    public String getSourceAngle() { return sourceAngle; }
    public void setSourceAngle(String sourceAngle) { this.sourceAngle = sourceAngle; }

    public String getExtractionStatus() { return extractionStatus; }
    public void setExtractionStatus(String extractionStatus) { this.extractionStatus = extractionStatus; }

    public boolean isVerifiedByHuman() { return verifiedByHuman; }
    public void setVerifiedByHuman(boolean verifiedByHuman) { this.verifiedByHuman = verifiedByHuman; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
