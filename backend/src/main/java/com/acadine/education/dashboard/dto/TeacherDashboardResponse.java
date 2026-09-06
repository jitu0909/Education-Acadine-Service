package com.acadine.education.dashboard.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class TeacherDashboardResponse {
    private long batchCount;
    private long studentCount;
    private long todayPresentCount;
    private List<TeacherBatchSummary> batches;

    @Data
    @Builder
    public static class TeacherBatchSummary {
        private Long id;
        private String name;
        private String courseName;
        private String courseDescription;
        private int studentCount;
        private long todayPresentCount;
    }
}
