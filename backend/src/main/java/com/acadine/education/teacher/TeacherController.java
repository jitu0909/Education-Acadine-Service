package com.acadine.education.teacher;

import com.acadine.education.common.dto.ApiResponse;
import com.acadine.education.teacher.dto.CreateTeacherRequest;
import com.acadine.education.teacher.dto.TeacherResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/v1/teachers")
@RequiredArgsConstructor
public class TeacherController {

    private final TeacherService teacherService;

    @GetMapping
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<List<TeacherResponse>>> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(ApiResponse.ok(teacherService.list(search, status)));
    }

    @GetMapping("/export")
    @PreAuthorize("hasRole('INSTITUTE_ADMIN')")
    public ResponseEntity<byte[]> export(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status) throws IOException {
        byte[] file = teacherService.exportTeachers(search, status);
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"teachers-export.xlsx\"")
            .contentType(MediaType.parseMediaType(
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
            .body(file);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<TeacherResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(teacherService.getById(id)));
    }

    @PostMapping
    @PreAuthorize("hasRole('INSTITUTE_ADMIN')")
    public ResponseEntity<ApiResponse<TeacherResponse>> create(
            @Valid @RequestBody CreateTeacherRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok(teacherService.create(request)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('INSTITUTE_ADMIN')")
    public ResponseEntity<ApiResponse<TeacherResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody CreateTeacherRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(teacherService.update(id, request)));
    }

    @PostMapping("/{id}/deactivate")
    @PreAuthorize("hasRole('INSTITUTE_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deactivate(@PathVariable Long id) {
        teacherService.deactivate(id);
        return ResponseEntity.ok(ApiResponse.ok(null,
            "Teacher deactivated. Login access is blocked but records are kept."));
    }

    @PostMapping("/{id}/activate")
    @PreAuthorize("hasRole('INSTITUTE_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> activate(@PathVariable Long id) {
        teacherService.activate(id);
        return ResponseEntity.ok(ApiResponse.ok(null,
            "Teacher reactivated. Portal login access is restored."));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('INSTITUTE_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        teacherService.deactivate(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Teacher deactivated"));
    }
}
