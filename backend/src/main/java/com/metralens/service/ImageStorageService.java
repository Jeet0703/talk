package com.metralens.service;

import com.metralens.dto.InspectionDtos.ImageSummary;
import com.metralens.entity.Inspection;
import com.metralens.entity.UploadedImage;
import com.metralens.exception.BadRequestException;
import com.metralens.exception.ResourceNotFoundException;
import com.metralens.repository.InspectionRepository;
import com.metralens.repository.UploadedImageRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.*;

@Service
public class ImageStorageService {

    private static final Set<String> ALLOWED_ANGLES = Set.of("FRONT", "BACK", "SIDE", "ADDITIONAL");
    private static final Map<String, String> EXT_CONTENT_TYPES = Map.of(
            "jpg", "image/jpeg",
            "jpeg", "image/jpeg",
            "png", "image/png",
            "webp", "image/webp"
    );

    private final Path rootStorageDir;
    private final long maxFileSizeBytes;
    private final InspectionRepository inspectionRepo;
    private final UploadedImageRepository imageRepo;

    public ImageStorageService(
            @Value("${metralens.storage.images-dir:../storage/images}") String imagesDir,
            @Value("${metralens.storage.max-file-size-bytes:10485760}") long maxFileSizeBytes,
            InspectionRepository inspectionRepo,
            UploadedImageRepository imageRepo
    ) {
        this.rootStorageDir = Paths.get(imagesDir).toAbsolutePath().normalize();
        this.maxFileSizeBytes = maxFileSizeBytes;
        this.inspectionRepo = inspectionRepo;
        this.imageRepo = imageRepo;
    }

    @Transactional
    public List<ImageSummary> storeInspectionImages(
            Long inspectionId,
            List<MultipartFile> files,
            List<String> angles,
            List<Integer> rotations
    ) {
        if (files == null || files.isEmpty()) {
            throw new BadRequestException("At least one image file must be provided.");
        }

        Inspection inspection = inspectionRepo.findById(inspectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Inspection not found with id: " + inspectionId));

        Path inspectionDir = rootStorageDir.resolve("inspection-" + inspectionId).normalize();
        if (!inspectionDir.startsWith(rootStorageDir)) {
            throw new BadRequestException("Invalid storage path.");
        }
        try {
            Files.createDirectories(inspectionDir);
        } catch (IOException e) {
            throw new IllegalStateException("Could not initialize image storage directory", e);
        }

        List<ImageSummary> savedSummaries = new ArrayList<>();
        for (int i = 0; i < files.size(); i++) {
            MultipartFile file = files.get(i);
            String angle = (angles != null && i < angles.size() && angles.get(i) != null)
                    ? angles.get(i).trim().toUpperCase()
                    : "ADDITIONAL";
            if (!ALLOWED_ANGLES.contains(angle)) {
                throw new BadRequestException("Unsupported image angle: " + angle + ". Allowed: FRONT, BACK, SIDE, ADDITIONAL.");
            }

            int rotation = (rotations != null && i < rotations.size() && rotations.get(i) != null)
                    ? ((rotations.get(i) % 360) + 360) % 360
                    : 0;
            if (rotation != 0 && rotation != 90 && rotation != 180 && rotation != 270) {
                throw new BadRequestException("Rotation must be 0, 90, 180, or 270 degrees.");
            }

            String validatedExt = validateImageFile(file);
            String contentType = EXT_CONTENT_TYPES.get(validatedExt);
            String safeOriginal = sanitizeOriginalFilename(file.getOriginalFilename(), validatedExt);
            String storedFilename = angle.toLowerCase() + "-" + UUID.randomUUID() + "." + validatedExt;
            Path targetPath = inspectionDir.resolve(storedFilename).normalize();
            if (!targetPath.startsWith(inspectionDir)) {
                throw new BadRequestException("Unsafe target filename.");
            }

            try (InputStream in = file.getInputStream()) {
                Files.copy(in, targetPath, StandardCopyOption.REPLACE_EXISTING);
            } catch (IOException e) {
                throw new IllegalStateException("Failed to store uploaded image: " + safeOriginal, e);
            }

            UploadedImage entity = new UploadedImage();
            entity.setInspection(inspection);
            entity.setAngleType(angle);
            entity.setOriginalFilename(safeOriginal);
            entity.setStoredFilename(storedFilename);
            entity.setStoragePath(targetPath.toString());
            entity.setContentType(contentType);
            entity.setFileSizeBytes(file.getSize());
            entity.setRotationDegrees(rotation);
            entity = imageRepo.save(entity);

            savedSummaries.add(toSummary(entity));
        }

        if ("DRAFT".equalsIgnoreCase(inspection.getStatus())) {
            inspection.setStatus("IMAGES_UPLOADED");
            inspectionRepo.save(inspection);
        }

        return savedSummaries;
    }

    @Transactional(readOnly = true)
    public List<ImageSummary> listInspectionImages(Long inspectionId) {
        if (!inspectionRepo.existsById(inspectionId)) {
            throw new ResourceNotFoundException("Inspection not found with id: " + inspectionId);
        }
        return imageRepo.findByInspectionIdOrderByUploadedAtAsc(inspectionId).stream()
                .map(this::toSummary)
                .toList();
    }

    @Transactional(readOnly = true)
    public LoadedImageResource loadImageFile(Long inspectionId, Long imageId) {
        UploadedImage image = imageRepo.findById(imageId)
                .orElseThrow(() -> new ResourceNotFoundException("Image not found with id: " + imageId));
        if (!image.getInspection().getId().equals(inspectionId)) {
            throw new ResourceNotFoundException("Image " + imageId + " does not belong to inspection " + inspectionId);
        }

        Path path = Paths.get(image.getStoragePath()).toAbsolutePath().normalize();
        if (!path.startsWith(rootStorageDir) || !Files.exists(path)) {
            throw new ResourceNotFoundException("Stored image file not found on disk.");
        }
        try {
            Resource resource = new UrlResource(path.toUri());
            return new LoadedImageResource(resource, image.getContentType(), image.getOriginalFilename());
        } catch (MalformedURLException e) {
            throw new ResourceNotFoundException("Invalid stored image URI.");
        }
    }

    private String validateImageFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Uploaded image file cannot be empty.");
        }
        if (file.getSize() > maxFileSizeBytes) {
            throw new BadRequestException("Image exceeds maximum allowed size of " + (maxFileSizeBytes / (1024 * 1024)) + " MB.");
        }

        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "";
        String ext = extractExtension(originalName);
        if (!EXT_CONTENT_TYPES.containsKey(ext)) {
            throw new BadRequestException("Unsupported file format (" + originalName + "). Allowed: JPG, JPEG, PNG, WebP.");
        }

        byte[] header = new byte[12];
        int read;
        try (InputStream in = file.getInputStream()) {
            read = in.read(header);
        } catch (IOException e) {
            throw new BadRequestException("Unable to read uploaded image stream.");
        }

        if (!matchesImageMagicBytes(ext, header, read)) {
            throw new BadRequestException("File content does not match declared image format (" + ext.toUpperCase() + ").");
        }
        return ext;
    }

    private boolean matchesImageMagicBytes(String ext, byte[] h, int len) {
        if (len < 4) return false;
        return switch (ext) {
            case "jpg", "jpeg" -> (h[0] & 0xFF) == 0xFF && (h[1] & 0xFF) == 0xD8 && (h[2] & 0xFF) == 0xFF;
            case "png" -> (h[0] & 0xFF) == 0x89 && h[1] == 'P' && h[2] == 'N' && h[3] == 'G';
            case "webp" -> len >= 12
                    && h[0] == 'R' && h[1] == 'I' && h[2] == 'F' && h[3] == 'F'
                    && h[8] == 'W' && h[9] == 'E' && h[10] == 'B' && h[11] == 'P';
            default -> false;
        };
    }

    private String extractExtension(String filename) {
        int idx = filename.lastIndexOf('.');
        if (idx < 0 || idx == filename.length() - 1) return "";
        return filename.substring(idx + 1).toLowerCase(Locale.ROOT);
    }

    private String sanitizeOriginalFilename(String name, String fallbackExt) {
        if (name == null || name.isBlank()) return "image." + fallbackExt;
        return Paths.get(name).getFileName().toString().replaceAll("[^a-zA-Z0-9._-]", "_");
    }

    private ImageSummary toSummary(UploadedImage img) {
        return new ImageSummary(
                img.getId(),
                img.getAngleType(),
                img.getOriginalFilename(),
                img.getFileSizeBytes(),
                img.getRotationDegrees(),
                img.getUploadedAt()
        );
    }

    public record LoadedImageResource(Resource resource, String contentType, String filename) {}
}
