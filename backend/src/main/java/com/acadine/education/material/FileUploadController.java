package com.acadine.education.material;

import com.acadine.education.common.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/files")
@RequiredArgsConstructor
public class FileUploadController {

    @Value("${app.storage.local-path:uploads}")
    private String uploadPath;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<Map<String, String>>> upload(
            @RequestParam("file") MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("VALIDATION", "File is empty"));
        }
        String original = file.getOriginalFilename() != null ? file.getOriginalFilename() : "file";
        String lower = original.toLowerCase(java.util.Locale.ROOT);
        if (!isAllowedStudyMaterialFile(lower, file.getContentType())) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("VALIDATION", "Only PDF and image files (PNG, JPG, JPEG, GIF, WEBP) are allowed"));
        }
        String ext = original.contains(".") ? original.substring(original.lastIndexOf('.')) : "";
        String stored = UUID.randomUUID() + ext;
        Path dir = Paths.get(uploadPath);
        Files.createDirectories(dir);
        Path target = dir.resolve(stored);
        Files.write(target, file.getBytes());
        String url = "/api/v1/files/" + stored;
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok(Map.of("url", url, "fileName", original), "File uploaded"));
    }

    private boolean isAllowedStudyMaterialFile(String filename, String contentType) {
        if (filename.endsWith(".pdf")
            || filename.endsWith(".png")
            || filename.endsWith(".jpg")
            || filename.endsWith(".jpeg")
            || filename.endsWith(".gif")
            || filename.endsWith(".webp")) {
            return true;
        }
        if (contentType == null) {
            return false;
        }
        String type = contentType.toLowerCase(java.util.Locale.ROOT);
        return type.equals("application/pdf")
            || type.startsWith("image/png")
            || type.startsWith("image/jpeg")
            || type.startsWith("image/gif")
            || type.startsWith("image/webp");
    }
}
