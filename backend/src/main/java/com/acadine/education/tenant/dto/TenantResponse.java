package com.acadine.education.tenant.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class TenantResponse {

    private Long id;
    private String name;
    private String code;
    private String logoUrl;
    private String primaryColor;
    private String email;
    private String phone;
    private String address;
    private String status;
    private Long planId;
    private String planName;
    private String subscriptionStatus;
    private Instant createdAt;
    private String adminEmail;
}
