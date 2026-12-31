package com.metralens.repository;

import com.metralens.entity.Inspection;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface InspectionRepository extends JpaRepository<Inspection, Long> {
    Optional<Inspection> findByInspectionCode(String inspectionCode);
    List<Inspection> findAllByOrderByCreatedAtDesc();
    long countByPreliminaryStatus(String preliminaryStatus);
    long countByReviewedFalse();
}
