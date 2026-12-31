package com.metralens.dto;

import jakarta.validation.constraints.NotBlank;
import java.time.Instant;
import java.util.List;

public class InspectionDtos {

    public static class CreateInspectionRequest {
        @NotBlank(message = "Product name is required")
        private String productName;
        private String brandName;
        private String categoryName;
        private String skuOrBarcode;
        private boolean importedProduct;
        private String locationNotes;

        public String getProductName() { return productName; }
        public void setProductName(String productName) { this.productName = productName; }
        public String getBrandName() { return brandName; }
        public void setBrandName(String brandName) { this.brandName = brandName; }
        public String getCategoryName() { return categoryName; }
        public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
        public String getSkuOrBarcode() { return skuOrBarcode; }
        public void setSkuOrBarcode(String skuOrBarcode) { this.skuOrBarcode = skuOrBarcode; }
        public boolean isImportedProduct() { return importedProduct; }
        public void setImportedProduct(boolean importedProduct) { this.importedProduct = importedProduct; }
        public String getLocationNotes() { return locationNotes; }
        public void setLocationNotes(String locationNotes) { this.locationNotes = locationNotes; }
    }

    public static class UpdateInspectionRequest {
        private String status;
        private String preliminaryStatus;
        private String finalStatus;
        private Boolean reviewed;
        private String locationNotes;

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getPreliminaryStatus() { return preliminaryStatus; }
        public void setPreliminaryStatus(String preliminaryStatus) { this.preliminaryStatus = preliminaryStatus; }
        public String getFinalStatus() { return finalStatus; }
        public void setFinalStatus(String finalStatus) { this.finalStatus = finalStatus; }
        public Boolean getReviewed() { return reviewed; }
        public void setReviewed(Boolean reviewed) { this.reviewed = reviewed; }
        public String getLocationNotes() { return locationNotes; }
        public void setLocationNotes(String locationNotes) { this.locationNotes = locationNotes; }
    }

    public static class CreateRemarkRequest {
        @NotBlank(message = "Remark text is required")
        private String remark;

        public String getRemark() { return remark; }
        public void setRemark(String remark) { this.remark = remark; }
    }

    public static class CategoryRequest {
        @NotBlank(message = "Category name is required")
        private String name;
        private String description;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }

    public record ImageSummary(
            Long id,
            String angleType,
            String originalFilename,
            Long fileSizeBytes,
            int rotationDegrees,
            Instant uploadedAt
    ) {}

    public record RemarkSummary(
            Long id,
            String remark,
            String inspectorName,
            Instant createdAt
    ) {}

    public record InspectionResponse(
            Long id,
            String inspectionCode,
            String productName,
            String brandName,
            String categoryName,
            String skuOrBarcode,
            boolean importedProduct,
            String status,
            String preliminaryStatus,
            String finalStatus,
            boolean reviewed,
            String locationNotes,
            String inspectorName,
            Instant createdAt,
            Instant finalizedAt,
            List<ImageSummary> images,
            List<RemarkSummary> remarks
    ) {}
}
