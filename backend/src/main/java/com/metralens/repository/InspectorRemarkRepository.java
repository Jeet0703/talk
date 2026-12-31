package com.metralens.repository;

import com.metralens.entity.InspectorRemark;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InspectorRemarkRepository extends JpaRepository<InspectorRemark, Long> {
    List<InspectorRemark> findByInspectionIdOrderByCreatedAtDesc(Long inspectionId);
}
