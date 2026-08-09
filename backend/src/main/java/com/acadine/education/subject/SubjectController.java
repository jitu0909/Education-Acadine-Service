package com.acadine.education.subject;

import com.acadine.education.common.dto.ApiResponse;
import com.acadine.education.subject.dto.CreateSubjectRequest;
import com.acadine.education.subject.dto.SubjectResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class SubjectController {

    private final SubjectService subjectService;

    @GetMapping("/api/v1/courses/{courseId}/subjects")
    public ResponseEntity<ApiResponse<List<SubjectResponse>>> listByCourse(
            @PathVariable Long courseId) {
        return ResponseEntity.ok(ApiResponse.ok(subjectService.listByCourse(courseId)));
    }

    @PostMapping("/api/v1/courses/{courseId}/subjects")
    public ResponseEntity<ApiResponse<SubjectResponse>> create(
            @PathVariable Long courseId,
            @Valid @RequestBody CreateSubjectRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok(subjectService.create(courseId, request)));
    }

    @PutMapping("/api/v1/subjects/{id}")
    public ResponseEntity<ApiResponse<SubjectResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody CreateSubjectRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(subjectService.update(id, request)));
    }

    @DeleteMapping("/api/v1/subjects/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        subjectService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Subject deactivated"));
    }
}
