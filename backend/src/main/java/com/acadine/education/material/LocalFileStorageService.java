package com.acadine.education.material;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
public class LocalFileStorageService {

    @Value("${app.storage.local-path:uploads}")
    private String uploadPath;

    public Path uploadDirectory() {
        Path path = Paths.get(uploadPath);
        if (!path.isAbsolute()) {
            path = Paths.get(System.getProperty("user.dir")).resolve(uploadPath);
        }
        return path.toAbsolutePath().normalize();
    }

    public String resourceLocationUri() {
        String uri = uploadDirectory().toUri().toString();
        return uri.endsWith("/") ? uri : uri + "/";
    }

    public Map<String, String> store(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File is empty");
        }

        String original = file.getOriginalFilename() != null ? file.getOriginalFilename() : "file";
        String lower = original.toLowerCase(Locale.ROOT);
        if (!isAllowedStudyMaterialFile(lower, file.getContentType())) {
            throw new IllegalArgumentException(
                "Only PDF and image files (PNG, JPG, JPEG, GIF, WEBP) are allowed");
        }

        String ext = original.contains(".") ? original.substring(original.lastIndexOf('.')) : "";
        String stored = UUID.randomUUID() + ext;
        Path dir = uploadDirectory();
        Files.createDirectories(dir);
        Path target = dir.resolve(stored);
        Files.write(target, file.getBytes());

        return Map.of("url", "/api/v1/files/" + stored, "fileName", original);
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
        String type = contentType.toLowerCase(Locale.ROOT);
        return type.equals("application/pdf")
            || type.startsWith("image/png")
            || type.startsWith("image/jpeg")
            || type.startsWith("image/gif")
            || type.startsWith("image/webp");
    }
}
