package com.acadine.education.dashboard;

import com.acadine.education.common.dto.ApiResponse;
import com.acadine.education.dashboard.dto.AdminDashboardResponse;
import com.acadine.education.dashboard.dto.SuperAdminDashboardResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/admin")
    public ResponseEntity<ApiResponse<AdminDashboardResponse>> adminDashboard() {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.getAdminDashboard()));
    }

    @GetMapping("/super-admin")
    public ResponseEntity<ApiResponse<SuperAdminDashboardResponse>> superAdminDashboard() {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.getSuperAdminDashboard()));
    }
}
