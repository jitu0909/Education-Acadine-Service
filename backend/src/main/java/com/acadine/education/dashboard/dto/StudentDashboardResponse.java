package com.acadine.education.dashboard.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Data
@Builder
public class StudentDashboardResponse {
    private Long batchId;
    private String batchName;
    private String courseName;
    private String courseDescription;
    private String teacherName;
    private String teacherEmail;
    private String teacherMobile;
    private long presentCount;
    private long absentCount;
    private long lateCount;
    private long classmateCount;
    private long noticeCount;
    private long pendingFeeCount;
    private java.math.BigDecimal pendingFeeBalance;
    private List<RecentNoticeSummary> recentNotices;
    private List<SubjectSummary> subjects;
    private List<EnrolledBatchSummary> batches;
    private List<UpcomingExamSummary> upcomingExams;

    @Data
    @Builder
    public static class EnrolledBatchSummary {
        private Long id;
        private String name;
        private String courseName;
        private String teacherName;
        private boolean primary;
    }

    @Data
    @Builder
    public static class SubjectSummary {
        private Long id;
        private String name;
        private String description;
    }

    @Data
    @Builder
    public static class UpcomingExamSummary {
        private Long id;
        private String title;
        private String topic;
        private String batchName;
        private Instant scheduledAt;
        private BigDecimal maxMarks;
    }

    @Data
    @Builder
    public static class RecentNoticeSummary {
        private Long id;
        private String title;
        private String publishedAt;
    }
}
