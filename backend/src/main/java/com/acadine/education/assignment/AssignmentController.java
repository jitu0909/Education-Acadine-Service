package com.acadine.education.assignment;

import com.acadine.education.assignment.dto.AssignmentResponse;
import com.acadine.education.assignment.dto.AssignmentSubmissionResponse;
import com.acadine.education.assignment.dto.CreateAssignmentRequest;
import com.acadine.education.assignment.dto.EvaluateSubmissionRequest;
import com.acadine.education.assignment.dto.SubmitAssignmentRequest;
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
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/assignments")
@RequiredArgsConstructor
public class AssignmentController {

    private final AssignmentService assignmentService;

    @GetMapping
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER', 'STUDENT')")
    public ResponseEntity<ApiResponse<List<AssignmentResponse>>> list(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) Long batchId) {
        return ResponseEntity.ok(ApiResponse.ok(assignmentService.list(principal, batchId)));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER', 'STUDENT')")
    public ResponseEntity<ApiResponse<AssignmentResponse>> getById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(assignmentService.getById(principal, id)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<AssignmentResponse>> create(
            @Valid @RequestBody CreateAssignmentRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok(assignmentService.create(request, principal), "Assignment created"));
    }

    @PostMapping("/{id}/publish")
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<AssignmentResponse>> publish(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(
            assignmentService.publish(id, principal), "Assignment published"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        assignmentService.delete(id, principal);
        return ResponseEntity.ok(ApiResponse.ok(null, "Assignment deleted"));
    }

    @GetMapping("/{id}/submissions")
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<List<AssignmentSubmissionResponse>>> listSubmissions(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(assignmentService.listSubmissions(principal, id)));
    }

    @PostMapping("/{id}/submissions")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<AssignmentSubmissionResponse>> submit(
            @PathVariable Long id,
            @RequestBody SubmitAssignmentRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok(
                assignmentService.submit(id, request, principal), "Assignment submitted"));
    }

    @PostMapping("/{id}/submissions/{submissionId}/evaluate")
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<AssignmentSubmissionResponse>> evaluate(
            @PathVariable Long id,
            @PathVariable Long submissionId,
            @Valid @RequestBody EvaluateSubmissionRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(
            assignmentService.evaluate(id, submissionId, request, principal), "Submission evaluated"));
    }
}
