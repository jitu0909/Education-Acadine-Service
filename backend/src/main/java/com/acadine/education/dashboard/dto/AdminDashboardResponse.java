package com.acadine.education.dashboard.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AdminDashboardResponse {

    private long studentCount;
    private long teacherCount;
    private long courseCount;
    private long batchCount;
}
