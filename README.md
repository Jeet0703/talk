# METRALENS — AI-Assisted Legal Metrology Compliance & Inspection Platform

**Problem Statement ID:** `SIH26034` (Smart India Hackathon 2026)  
**Problem Statement:** Software System to check compliance of Packaged Commodities under Legal Metrology (Packaged Commodities) Rules, 2011 by scanning products, images and labels.

---

## 1. Overview

METRALENS is a modular, full-stack compliance and inspection platform with three primary user workflows:

- **Government Inspector (`INSPECTOR`):** Upload multi-angle packaging images, run OpenCV + Tesseract OCR extraction, manually verify/correct uncertain OCR values, evaluate declarations against configurable Legal Metrology rules, record remarks, and generate/preview/download Apache PDFBox inspection reports.
- **Administrator (`ADMIN`):** Manage users and roles, configure dynamic Legal Metrology compliance rules and product categories, monitor real-time database analytics, and review all inspections and reports.
- **Consumer (`CONSUMER`):** Scan/upload packaged products to inspect MRP, net quantity, manufacturer/importer details, missing/unclear declarations, and plain-language ingredient explanations clearly separated from Legal Metrology packaging compliance.

---

## 2. Architecture & Technology Stack

| Module | Directory | Stack |
|---|---|---|
| **Frontend** | `frontend/` | React.js, Vite, Tailwind CSS, Axios, React Router, Recharts |
| **Backend API** | `backend/` | Java, Spring Boot, Spring Security (JWT), Spring Data JPA, Apache PDFBox |
| **Database** | `database/` | MySQL 8.0 (`schema.sql`, `seed.sql`) |
| **OCR Service** | `ocr-service/` | Python 3.11+, FastAPI, OpenCV, Tesseract OCR (`pytesseract`) |
| **Storage** | `storage/` | Local image evidence (`storage/images/`) & PDF reports (`storage/reports/`) |

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full system architecture, data flow, and API contract.

---

## 3. Folder Structure

```text
talk/
├── README.md
├── .env.example
├── .gitignore
├── docs/
│   └── ARCHITECTURE.md
├── database/                         # MySQL DDL & seed scripts (Phase 3+)
├── frontend/                         # React + Vite + Tailwind CSS (Phase 2+)
│   └── src/
│       ├── api/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       │   ├── public/
│       │   ├── admin/
│       │   ├── inspector/
│       │   ├── consumer/
│       │   └── shared/
│       ├── routes/
│       └── utils/
├── backend/                          # Spring Boot REST API + Compliance Engine + PDFBox (Phase 3+)
│   └── src/
│       ├── main/java/com/metralens/
│       │   ├── config/
│       │   ├── controller/
│       │   ├── dto/
│       │   ├── entity/
│       │   ├── exception/
│       │   ├── repository/
│       │   ├── security/
│       │   └── service/
│       ├── main/resources/
│       └── test/java/com/metralens/
├── ocr-service/                      # Python FastAPI + OpenCV + Tesseract OCR (Phase 6+)
│   ├── app/
│   └── tests/
└── storage/
    ├── images/
    └── reports/
```

---

## 4. Environment Configuration

Copy `.env.example` to `.env` and populate your MySQL credentials, JWT secret, and Tesseract path before starting the services in later phases.

```powershell
Copy-Item .env.example .env
```

---

## 5. Development Phases & Git Rollback Workflow

Each completed phase is committed and tagged on GitHub (`phase-1` through `phase-13`) so you can inspect or restore any milestone:

```powershell
git tag -l                   # List completed phase tags
git checkout phase-1         # Inspect or revert to a specific phase
```

### Phase Roadmap
1. **Phase 1:** Project architecture and folder setup *(current)*
2. **Phase 2:** React frontend and responsive dashboard
3. **Phase 3:** Spring Boot backend and MySQL integration
4. **Phase 4:** Authentication and role-based access
5. **Phase 5:** Product image upload
6. **Phase 6:** Python OCR service and extraction
7. **Phase 7:** Editable declaration verification
8. **Phase 8:** Legal Metrology rule engine
9. **Phase 9:** Compliance results and evidence
10. **Phase 10:** PDF report generation
11. **Phase 11:** Admin analytics and inspection history
12. **Phase 12:** Consumer scanning interface
13. **Phase 13:** Testing and deployment
