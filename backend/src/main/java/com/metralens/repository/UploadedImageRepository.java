package com.metralens.repository;

import com.metralens.entity.UploadedImage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface UploadedImageRepository extends JpaRepository<UploadedImage, Long> {
    List<UploadedImage> findByInspectionIdOrderByUploadedAtAsc(Long inspectionId);
}
