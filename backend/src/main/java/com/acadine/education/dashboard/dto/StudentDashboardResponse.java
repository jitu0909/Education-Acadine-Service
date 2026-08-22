package com.acadine.education.dashboard.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class StudentDashboardResponse {
    private Long batchId;
    private String batchName;
    private String courseName;
    private String teacherName;
    private long presentCount;
    private long absentCount;
    private long noticeCount;
    private long pendingFeeCount;
    private java.math.BigDecimal pendingFeeBalance;
    private List<RecentNoticeSummary> recentNotices;

    @Data
    @Builder
    public static class RecentNoticeSummary {
        private Long id;
        private String title;
        private String publishedAt;
    }
}
