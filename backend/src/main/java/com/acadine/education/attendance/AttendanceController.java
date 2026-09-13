package com.acadine.education.attendance;

import com.acadine.education.attendance.dto.AttendanceSubjectResponse;
import com.acadine.education.attendance.dto.BatchAttendanceResponse;
import com.acadine.education.attendance.dto.SaveAttendanceRequest;
import com.acadine.education.common.dto.ApiResponse;
import com.acadine.education.common.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/batches/{batchId}/attendance")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;

    @GetMapping("/subjects")
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<List<AttendanceSubjectResponse>>> listSubjects(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long batchId) {
        return ResponseEntity.ok(ApiResponse.ok(
            attendanceService.listAttendanceSubjects(principal, batchId)));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<BatchAttendanceResponse>> getAttendance(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long batchId,
            @RequestParam Long subjectId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(ApiResponse.ok(
            attendanceService.getBatchAttendance(principal, batchId, subjectId, date)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('INSTITUTE_ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<BatchAttendanceResponse>> saveAttendance(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long batchId,
            @Valid @RequestBody SaveAttendanceRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(
            attendanceService.saveBatchAttendance(principal, batchId, request, principal.getId()),
            "Attendance saved"));
    }
}
