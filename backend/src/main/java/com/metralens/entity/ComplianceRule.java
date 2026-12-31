package com.metralens.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "compliance_rules")
public class ComplianceRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "rule_code", nullable = false, unique = true, length = 64)
    private String ruleCode;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(name = "legal_provision_reference", nullable = false, length = 200)
    private String legalProvisionReference;

    @Column(name = "product_category", nullable = false, length = 100)
    private String productCategory = "ALL";

    @Column(name = "required_field", nullable = false, length = 80)
    private String requiredField;

    @Column(name = "validation_condition", nullable = false, length = 64)
    private String validationCondition;

    @Column(name = "error_message", nullable = false, length = 500)
    private String errorMessage;

    @Column(name = "effective_date", nullable = false)
    private LocalDate effectiveDate;

    @Column(nullable = false)
    private boolean active = true;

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

    public String getRuleCode() { return ruleCode; }
    public void setRuleCode(String ruleCode) { this.ruleCode = ruleCode; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getLegalProvisionReference() { return legalProvisionReference; }
    public void setLegalProvisionReference(String legalProvisionReference) { this.legalProvisionReference = legalProvisionReference; }

    public String getProductCategory() { return productCategory; }
    public void setProductCategory(String productCategory) { this.productCategory = productCategory; }

    public String getRequiredField() { return requiredField; }
    public void setRequiredField(String requiredField) { this.requiredField = requiredField; }

    public String getValidationCondition() { return validationCondition; }
    public void setValidationCondition(String validationCondition) { this.validationCondition = validationCondition; }

    public String getErrorMessage() { return errorMessage; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }

    public LocalDate getEffectiveDate() { return effectiveDate; }
    public void setEffectiveDate(LocalDate effectiveDate) { this.effectiveDate = effectiveDate; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
