package com.acadine.education.assessment.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Data
@Builder
public class PublicReportResponse {

    private String instituteName;
    private String studentName;
    private String batchName;
    private String batchTimeLabel;
    private String subjectName;
    private String testTitle;
    private String topic;
    private Instant testDate;
    private BigDecimal marksObtained;
    private BigDecimal maxMarks;
    private BigDecimal percentage;
    private String grade;
    private String remarks;
    private Integer durationMinutes;
    private BigDecimal classAverageMarks;
    private BigDecimal classAveragePercentage;
    private BigDecimal classTopMarks;
    private Integer weakTopicCount;
    private Integer rank;
    private Integer totalStudents;
    private String percentileLabel;
    private String answerSheetUrl;
    private String publicReportUrl;
    private List<TopicPerformanceResponse> topicPerformance;
}
