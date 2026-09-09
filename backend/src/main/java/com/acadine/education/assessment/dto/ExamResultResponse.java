package com.acadine.education.assessment.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
public class ExamResultResponse {

    private Long id;
    private Long testId;
    private String testTitle;
    private String topic;
    private Long studentId;
    private String studentName;
    private BigDecimal marksObtained;
    private BigDecimal maxMarks;
    private BigDecimal percentage;
    private String grade;
    private String remarks;
    private String status;
    /** SCORED when marks uploaded; MISSED when test was graded but this student has no entry. */
    private String outcome;
    private Instant createdAt;
    private String publicReportToken;
    private String answerSheetUrl;
    private String publicReportUrl;
}
