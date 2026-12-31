package com.metralens.repository;

import com.metralens.entity.InspectionReport;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface InspectionReportRepository extends JpaRepository<InspectionReport, Long> {
    Optional<InspectionReport> findByInspectionId(Long inspectionId);
}
