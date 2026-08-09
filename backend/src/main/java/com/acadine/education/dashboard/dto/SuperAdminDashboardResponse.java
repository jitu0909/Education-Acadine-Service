package com.acadine.education.dashboard.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class SuperAdminDashboardResponse {

    private long tenantCount;
    private long activeTenantCount;
    private long planCount;
}
