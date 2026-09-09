package com.acadine.education.parent.dto;

import com.acadine.education.dashboard.dto.StudentDashboardResponse;
import com.acadine.education.assessment.dto.ExamResultResponse;
import com.acadine.education.assessment.dto.TopicPerformanceResponse;
import com.acadine.education.student.dto.StudentAttendanceHistoryResponse;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
public class ParentChildDashboardResponse {

    private Long studentId;
    private String studentName;
    private String batchName;
    private String courseName;
    private String courseDescription;
    private List<StudentDashboardResponse.SubjectSummary> subjects;
    private StudentAttendanceHistoryResponse attendance;
    private long pendingFeeCount;
    private BigDecimal pendingFeeBalance;
    private List<ExamResultResponse> recentResults;
    private List<TopicPerformanceResponse> topicPerformance;
    private BigDecimal averageScorePercentage;
    private long weakTopicCount;
}
