package com.acadine.education.assessment;

import com.acadine.education.assessment.dto.BulkExamResultsRequest;
import com.acadine.education.assessment.dto.CreateExamRequest;
import com.acadine.education.assessment.dto.ExamResponse;
import com.acadine.education.assessment.dto.ExamResultResponse;
import com.acadine.education.assessment.dto.TopicPerformanceResponse;
import com.acadine.education.common.dto.ApiResponse;
import com.acadine.education.common.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/exams")
@RequiredArgsConstructor
public class ExamController {

    private final ExamService examService;

    @GetMapping
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER', 'STUDENT', 'PARENT')")
    public ResponseEntity<ApiResponse<List<ExamResponse>>> list(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) Long batchId) {
        return ResponseEntity.ok(ApiResponse.ok(examService.listExams(principal, batchId)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<ExamResponse>> create(
            @Valid @RequestBody CreateExamRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok(examService.createExam(request, principal), "Test created"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<ExamResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody CreateExamRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(
            examService.updateExam(id, request, principal), "Test updated"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        examService.deleteExam(id, principal);
        return ResponseEntity.ok(ApiResponse.ok(null, "Test deleted"));
    }

    @PostMapping("/{id}/publish")
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<ExamResponse>> publish(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(
            examService.publishExam(id, principal), "Test published"));
    }

    @PostMapping("/{id}/results")
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<List<ExamResultResponse>>> saveResults(
            @PathVariable Long id,
            @Valid @RequestBody BulkExamResultsRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(
            examService.saveResults(id, request, principal), "Results saved"));
    }

    @GetMapping("/{id}/results")
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<List<ExamResultResponse>>> listResults(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(examService.listExamResults(principal, id)));
    }

    @GetMapping("/students/{studentId}/results")
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER', 'STUDENT', 'PARENT')")
    public ResponseEntity<ApiResponse<List<ExamResultResponse>>> studentResults(
            @PathVariable Long studentId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(examService.listStudentResults(principal, studentId)));
    }

    @GetMapping("/students/{studentId}/weak-topics")
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER', 'STUDENT', 'PARENT')")
    public ResponseEntity<ApiResponse<List<TopicPerformanceResponse>>> weakTopics(
            @PathVariable Long studentId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(examService.weakTopics(principal, studentId)));
    }
}
