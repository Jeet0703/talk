-- ============================================================================
-- METRALENS (SIH26034) - MySQL 8.0 Database Schema
-- Legal Metrology (Packaged Commodities) Rules, 2011 Compliance System
-- ============================================================================

CREATE DATABASE IF NOT EXISTS metralens_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE metralens_db;

-- 1. Roles
CREATE TABLE IF NOT EXISTS roles (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(32) NOT NULL UNIQUE,
  description VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Users
CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role_id BIGINT NOT NULL,
  department VARCHAR(120),
  badge_number VARCHAR(64),
  phone VARCHAR(32),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id),
  INDEX idx_users_role (role_id),
  INDEX idx_users_active (active)
) ENGINE=InnoDB;

-- 3. Product Categories
CREATE TABLE IF NOT EXISTS product_categories (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(255),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. Products
CREATE TABLE IF NOT EXISTS products (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  product_name VARCHAR(200) NOT NULL,
  brand_name VARCHAR(150),
  category_id BIGINT,
  sku_or_barcode VARCHAR(100),
  imported_product BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES product_categories(id),
  INDEX idx_products_name (product_name),
  INDEX idx_products_brand (brand_name)
) ENGINE=InnoDB;

-- 5. Inspections
CREATE TABLE IF NOT EXISTS inspections (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  inspection_code VARCHAR(40) NOT NULL UNIQUE,
  product_id BIGINT NOT NULL,
  inspector_id BIGINT,
  status VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
  preliminary_status VARCHAR(40) DEFAULT 'NEEDS_REVIEW',
  final_status VARCHAR(40),
  reviewed BOOLEAN NOT NULL DEFAULT FALSE,
  location_notes VARCHAR(255),
  finalized_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_inspections_product FOREIGN KEY (product_id) REFERENCES products(id),
  CONSTRAINT fk_inspections_inspector FOREIGN KEY (inspector_id) REFERENCES users(id),
  INDEX idx_inspections_status (status),
  INDEX idx_inspections_prelim (preliminary_status),
  INDEX idx_inspections_created (created_at)
) ENGINE=InnoDB;

-- 6. Uploaded Images
CREATE TABLE IF NOT EXISTS uploaded_images (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  inspection_id BIGINT NOT NULL,
  angle_type VARCHAR(24) NOT NULL,
  original_filename VARCHAR(255) NOT NULL,
  stored_filename VARCHAR(255) NOT NULL,
  storage_path VARCHAR(500) NOT NULL,
  content_type VARCHAR(64) NOT NULL,
  file_size_bytes BIGINT NOT NULL,
  rotation_degrees INT NOT NULL DEFAULT 0,
  preprocessed_path VARCHAR(500),
  uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_images_inspection FOREIGN KEY (inspection_id) REFERENCES inspections(id) ON DELETE CASCADE,
  INDEX idx_images_inspection (inspection_id)
) ENGINE=InnoDB;

-- 7. Extracted Declarations
CREATE TABLE IF NOT EXISTS extracted_declarations (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  inspection_id BIGINT NOT NULL,
  field_name VARCHAR(80) NOT NULL,
  extracted_value TEXT,
  verified_value TEXT,
  confidence DECIMAL(5,2),
  source_image_id BIGINT,
  source_angle VARCHAR(24),
  extraction_status VARCHAR(32) NOT NULL DEFAULT 'UNCERTAIN',
  verified_by_human BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_declarations_inspection FOREIGN KEY (inspection_id) REFERENCES inspections(id) ON DELETE CASCADE,
  CONSTRAINT fk_declarations_image FOREIGN KEY (source_image_id) REFERENCES uploaded_images(id) ON DELETE SET NULL,
  UNIQUE KEY uq_inspection_field (inspection_id, field_name),
  INDEX idx_declarations_status (extraction_status)
) ENGINE=InnoDB;

-- 8. Compliance Rules
CREATE TABLE IF NOT EXISTS compliance_rules (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  rule_code VARCHAR(64) NOT NULL UNIQUE,
  title VARCHAR(200) NOT NULL,
  legal_provision_reference VARCHAR(200) NOT NULL,
  product_category VARCHAR(100) NOT NULL DEFAULT 'ALL',
  required_field VARCHAR(80) NOT NULL,
  validation_condition VARCHAR(64) NOT NULL,
  error_message VARCHAR(500) NOT NULL,
  effective_date DATE NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_rules_active_cat (active, product_category)
) ENGINE=InnoDB;

-- 9. Compliance Results
CREATE TABLE IF NOT EXISTS compliance_results (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  inspection_id BIGINT NOT NULL,
  rule_id BIGINT NOT NULL,
  rule_code VARCHAR(64) NOT NULL,
  rule_title VARCHAR(200) NOT NULL,
  legal_provision_reference VARCHAR(200),
  status VARCHAR(32) NOT NULL,
  extracted_value TEXT,
  expected_requirement VARCHAR(500),
  reason VARCHAR(500),
  evidence_image_id BIGINT,
  evidence_image_angle VARCHAR(24),
  evaluated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_results_inspection FOREIGN KEY (inspection_id) REFERENCES inspections(id) ON DELETE CASCADE,
  CONSTRAINT fk_results_rule FOREIGN KEY (rule_id) REFERENCES compliance_rules(id),
  CONSTRAINT fk_results_image FOREIGN KEY (evidence_image_id) REFERENCES uploaded_images(id) ON DELETE SET NULL,
  INDEX idx_results_inspection (inspection_id),
  INDEX idx_results_status (status)
) ENGINE=InnoDB;

-- 10. Inspector Remarks
CREATE TABLE IF NOT EXISTS inspector_remarks (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  inspection_id BIGINT NOT NULL,
  inspector_id BIGINT,
  remark TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_remarks_inspection FOREIGN KEY (inspection_id) REFERENCES inspections(id) ON DELETE CASCADE,
  CONSTRAINT fk_remarks_inspector FOREIGN KEY (inspector_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_remarks_inspection (inspection_id)
) ENGINE=InnoDB;

-- 11. Inspection Reports
CREATE TABLE IF NOT EXISTS inspection_reports (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  inspection_id BIGINT NOT NULL UNIQUE,
  report_number VARCHAR(64) NOT NULL UNIQUE,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  generated_by BIGINT,
  generated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reports_inspection FOREIGN KEY (inspection_id) REFERENCES inspections(id) ON DELETE CASCADE,
  CONSTRAINT fk_reports_user FOREIGN KEY (generated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;
