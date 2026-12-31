package com.metralens.repository;

import com.metralens.entity.ExtractedDeclaration;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ExtractedDeclarationRepository extends JpaRepository<ExtractedDeclaration, Long> {
    List<ExtractedDeclaration> findByInspectionIdOrderByIdAsc(Long inspectionId);
    Optional<ExtractedDeclaration> findByInspectionIdAndFieldName(Long inspectionId, String fieldName);
}
