package com.acadine.education.auth.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AuthResponse {

    private String accessToken;
    private String refreshToken;
    private long expiresIn;
    private UserInfo user;

    @Data
    @Builder
    public static class UserInfo {
        private Long id;
        private String email;
        private String firstName;
        private String lastName;
        private String role;
        private Long tenantId;
        private String tenantName;
        private Long teacherId;
        private Long studentId;
        private Long batchId;
        private java.util.List<Long> linkedStudentIds;
    }
}
