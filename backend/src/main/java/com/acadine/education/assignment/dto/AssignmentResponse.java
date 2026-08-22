package com.acadine.education.assignment.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
public class AssignmentResponse {

    private Long id;
    private Long batchId;
    private String batchName;
    private Long subjectId;
    private String subjectName;
    private String title;
    private String description;
    private Instant dueDate;
    private BigDecimal maxMarks;
    private String status;
    private Instant createdAt;
    private long submissionCount;
    private AssignmentSubmissionSummary mySubmission;

    @Data
    @Builder
    public static class AssignmentSubmissionSummary {
        private Long id;
        private String status;
        private BigDecimal marksObtained;
        private Instant submittedAt;
    }
}
