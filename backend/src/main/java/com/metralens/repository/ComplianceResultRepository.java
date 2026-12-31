package com.metralens.repository;

import com.metralens.entity.ComplianceResult;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ComplianceResultRepository extends JpaRepository<ComplianceResult, Long> {
    List<ComplianceResult> findByInspectionIdOrderByRuleCodeAsc(Long inspectionId);
    void deleteByInspectionId(Long inspectionId);
}
