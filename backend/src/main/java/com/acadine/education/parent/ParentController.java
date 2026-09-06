package com.acadine.education.parent;

import com.acadine.education.common.dto.ApiResponse;
import com.acadine.education.common.security.UserPrincipal;
import com.acadine.education.parent.dto.CreateParentLoginRequest;
import com.acadine.education.parent.dto.ParentChildDashboardResponse;
import com.acadine.education.parent.dto.ParentChildSummaryResponse;
import com.acadine.education.parent.dto.ParentLoginResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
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
public class ParentController {

    private final ParentService parentService;

    @GetMapping("/api/v1/parent/children")
    @PreAuthorize("hasRole('PARENT')")
    public ResponseEntity<ApiResponse<List<ParentChildSummaryResponse>>> listChildren(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(parentService.listChildren(principal)));
    }

    @GetMapping("/api/v1/parent/children/{studentId}/dashboard")
    @PreAuthorize("hasRole('PARENT')")
    public ResponseEntity<ApiResponse<ParentChildDashboardResponse>> childDashboard(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long studentId) {
        return ResponseEntity.ok(ApiResponse.ok(parentService.getChildDashboard(principal, studentId)));
    }

    @GetMapping("/api/v1/students/{studentId}/parent-login")
    @PreAuthorize("hasRole('INSTITUTE_ADMIN')")
    public ResponseEntity<ApiResponse<ParentLoginResponse>> getParentLogin(@PathVariable Long studentId) {
        return ResponseEntity.ok(ApiResponse.ok(parentService.getParentLogin(studentId)));
    }

    @PutMapping("/api/v1/students/{studentId}/parent-login")
    @PreAuthorize("hasRole('INSTITUTE_ADMIN')")
    public ResponseEntity<ApiResponse<ParentLoginResponse>> updateParentLogin(
            @PathVariable Long studentId,
            @Valid @RequestBody CreateParentLoginRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(
            parentService.upsertParentLogin(studentId, request), "Parent login saved"));
    }

    @PostMapping("/api/v1/students/{studentId}/parent-login")
    @PreAuthorize("hasRole('INSTITUTE_ADMIN')")
    public ResponseEntity<ApiResponse<ParentChildSummaryResponse>> createParentLogin(
            @PathVariable Long studentId,
            @Valid @RequestBody CreateParentLoginRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok(
                parentService.createParentLogin(studentId, request), "Parent login created"));
    }
}
