package com.acadine.education.imports;

import com.acadine.education.common.dto.ApiResponse;
import com.acadine.education.imports.dto.BulkImportResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/v1/import")
@RequiredArgsConstructor
public class BulkImportController {

    private final BulkImportService bulkImportService;

    @PostMapping(value = "/students", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('INSTITUTE_ADMIN')")
    public ResponseEntity<ApiResponse<BulkImportResponse>> importStudents(
            @RequestParam("file") MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("VALIDATION", "File is empty"));
        }
        BulkImportResponse result = bulkImportService.importStudents(file);
        return ResponseEntity.ok(ApiResponse.ok(result, "Student import completed"));
    }

    @PostMapping(value = "/teachers", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('INSTITUTE_ADMIN')")
    public ResponseEntity<ApiResponse<BulkImportResponse>> importTeachers(
            @RequestParam("file") MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("VALIDATION", "File is empty"));
        }
        BulkImportResponse result = bulkImportService.importTeachers(file);
        return ResponseEntity.ok(ApiResponse.ok(result, "Teacher import completed"));
    }

    @GetMapping("/students/template")
    @PreAuthorize("hasRole('INSTITUTE_ADMIN')")
    public ResponseEntity<byte[]> studentTemplate() {
        String csv = "name,mobile,parentMobile,parentEmail,batchName,email,password\n"
            + "Demo Student,+91 90000 22222,+91 90000 33333,parent@example.com,Batch A,student@example.com,student123\n";
        return csvAttachment("student-import-template.csv", csv);
    }

    @GetMapping("/teachers/template")
    @PreAuthorize("hasRole('INSTITUTE_ADMIN')")
    public ResponseEntity<byte[]> teacherTemplate() {
        String csv = "name,email,mobile,qualification,password\n"
            + "Demo Teacher,teacher@example.com,+91 90000 11111,M.Sc Physics,teacher123\n";
        return csvAttachment("teacher-import-template.csv", csv);
    }

    private ResponseEntity<byte[]> csvAttachment(String filename, String csv) {
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
            .contentType(MediaType.parseMediaType("text/csv"))
            .body(csv.getBytes(java.nio.charset.StandardCharsets.UTF_8));
    }
}
