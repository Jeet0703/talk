# METRALENS — System Architecture Specification (Phase 1)

## 1. High-Level Request & Data Flow

```text
[React Frontend (Vite)]
   │  HTTPS / REST + JWT Bearer
   ▼
[Spring Boot API Gateway & Core Backend]
   ├──► Auth & RBAC (Spring Security + JWT + BCrypt)
   ├──► Storage Service (Validated JPG/JPEG/PNG/WebP -> storage/images/)
   ├──► OCR Integration Client ──► [FastAPI OCR Microservice]
   │                                  ├── OpenCV (rotate, denoise, deskew, CLAHE, threshold)
   │                                  └── Tesseract OCR (field extraction + confidence + status)
   ├──► Human Verification Layer (Inspector reviews/edits extracted_declarations)
   ├──► Deterministic Rule Engine (evaluates against DB compliance_rules -> PASS / FAIL / NEEDS_REVIEW / NOT_APPLICABLE)
   ├──► Apache PDFBox Service (renders inspection PDF -> storage/reports/)
   └──► MySQL 8.0 (Spring Data JPA across 11 core tables)
```

---

## 2. Core Design Principles

1. **No Unverified Legal Hardcoding:** Legal Metrology (Packaged Commodities) Rules, 2011 checks are stored as configurable database rules (`compliance_rules`) managed by `ADMIN` users (Rule ID, title, legal provision reference, category, required field, validation condition, error message, effective date, active status).
2. **Human-in-the-Loop Verification:** Low-confidence OCR outputs are marked `UNCERTAIN` and trigger `NEEDS_REVIEW`. Automated checks produce a **preliminary** status; an inspector must review/edit declarations, add remarks, and explicitly finalize the inspection.
3. **Consumer Separation:** Consumer mode clearly separates:
   - **Legal Metrology Packaging Declarations** (MRP, Net Quantity, Manufacturer/Importer, Origin, Consumer Care, missing/unclear declarations), and
   - **Ingredient Information** (plain-language descriptions without fabricated medical or safety claims).

---

## 3. Planned MySQL Database Schema (11 Tables)

| Table | Purpose |
|---|---|
| `roles` | `ADMIN`, `INSPECTOR`, `CONSUMER` |
| `users` | Authenticated user accounts, hashed passwords, status, profile fields |
| `product_categories` | Configurable commodity categories (e.g., Food, Beverages, Cosmetics, Electronics, Imported Goods) |
| `products` | Product metadata (name, brand, category FK, SKU/barcode if available) |
| `inspections` | Inspection lifecycle (`INSPECTION_ID`, inspector FK, product FK, status, preliminary & final status, timestamps) |
| `uploaded_images` | Multi-angle images (`FRONT`, `BACK`, `SIDE`, `OTHER`), path, size, rotation metadata |
| `extracted_declarations` | Per-field OCR & human-verified values, confidence, source image FK, status (`EXTRACTED`, `UNCERTAIN`, `MISSING`, `VERIFIED`) |
| `compliance_rules` | Dynamic rules under Legal Metrology (Packaged Commodities) Rules, 2011 |
| `compliance_results` | Rule-by-rule evaluation (`PASS`, `FAIL`, `NEEDS_REVIEW`, `NOT_APPLICABLE`), reason, expected vs extracted, evidence image FK |
| `inspector_remarks` | Timestamped notes and final review remarks by inspectors |
| `inspection_reports` | Generated Apache PDFBox report metadata and file path |

---

## 4. Planned REST API Contract

- **Authentication:** `POST /api/auth/register`, `POST /api/auth/login`
- **Users:** `GET /api/users`, `GET /api/users/profile`
- **Inspections:** `POST /api/inspections`, `GET /api/inspections`, `GET /api/inspections/{id}`, `PUT /api/inspections/{id}`
- **Images:** `POST /api/inspections/{id}/images`
- **OCR:** `POST /api/ocr/extract`
- **Declarations:** `GET /api/inspections/{id}/declarations`, `PUT /api/inspections/{id}/declarations`
- **Compliance:** `POST /api/compliance/validate/{inspectionId}`, `GET /api/compliance/results/{inspectionId}`
- **Rules:** `GET /api/rules`, `POST /api/rules`, `PUT /api/rules/{id}`, `DELETE /api/rules/{id}`
- **Reports:** `POST /api/reports/{inspectionId}`, `GET /api/reports/{inspectionId}/download`
- **Dashboard:** `GET /api/dashboard/statistics`
