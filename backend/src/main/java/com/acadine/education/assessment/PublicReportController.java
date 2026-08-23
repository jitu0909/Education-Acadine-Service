package com.acadine.education.assessment;

import com.acadine.education.assessment.dto.PublicReportResponse;
import com.acadine.education.common.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/public/reports")
@RequiredArgsConstructor
public class PublicReportController {

    private final PublicReportService publicReportService;

    @GetMapping("/{token}")
    public ResponseEntity<ApiResponse<PublicReportResponse>> getReport(@PathVariable String token) {
        return ResponseEntity.ok(ApiResponse.ok(publicReportService.getByToken(token)));
    }
}
