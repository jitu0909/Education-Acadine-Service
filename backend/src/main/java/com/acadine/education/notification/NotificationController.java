package com.acadine.education.notification;

import com.acadine.education.common.dto.ApiResponse;
import com.acadine.education.common.security.UserPrincipal;
import com.acadine.education.notification.dto.NotificationResponse;
import com.acadine.education.notification.dto.NotificationSettingsRequest;
import com.acadine.education.notification.dto.NotificationSettingsResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<NotificationResponse>>> list(
            @AuthenticationPrincipal UserPrincipal principal) {
        Long tenantId = principal.getTenantId();
        return ResponseEntity.ok(ApiResponse.ok(
            notificationService.listForUser(tenantId, principal.getId())));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponse<Map<String, Long>>> unreadCount(
            @AuthenticationPrincipal UserPrincipal principal) {
        long count = notificationService.unreadCount(principal.getTenantId(), principal.getId());
        return ResponseEntity.ok(ApiResponse.ok(Map.of("count", count)));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<ApiResponse<Void>> markRead(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        notificationService.markRead(id, principal.getId());
        return ResponseEntity.ok(ApiResponse.ok(null, "Marked as read"));
    }

    @GetMapping("/settings")
    @PreAuthorize("hasRole('INSTITUTE_ADMIN')")
    public ResponseEntity<ApiResponse<NotificationSettingsResponse>> getSettings(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(
            notificationService.getSettings(principal.getTenantId())));
    }

    @PutMapping("/settings")
    @PreAuthorize("hasRole('INSTITUTE_ADMIN')")
    public ResponseEntity<ApiResponse<NotificationSettingsResponse>> updateSettings(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody NotificationSettingsRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(
            notificationService.updateSettings(principal.getTenantId(), request)));
    }
}
