package com.acadine.education.tenant;

import com.acadine.education.common.dto.ApiResponse;
import com.acadine.education.tenant.dto.InstituteContactResponse;
import com.acadine.education.tenant.dto.TenantResponse;
import com.acadine.education.tenant.dto.UpdateInstituteProfileRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/institute")
@RequiredArgsConstructor
public class InstituteProfileController {

    private final TenantService tenantService;

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<TenantResponse>> getProfile() {
        return ResponseEntity.ok(ApiResponse.ok(tenantService.getCurrentInstituteProfile()));
    }

    @GetMapping("/contact")
    public ResponseEntity<ApiResponse<InstituteContactResponse>> getContact() {
        return ResponseEntity.ok(ApiResponse.ok(tenantService.getInstituteContact()));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<TenantResponse>> updateProfile(
            @Valid @RequestBody UpdateInstituteProfileRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(
            tenantService.updateCurrentInstituteProfile(request), "Institute profile updated"));
    }
}
