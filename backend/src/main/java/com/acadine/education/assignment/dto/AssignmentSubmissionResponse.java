package com.acadine.education.assignment.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
public class AssignmentSubmissionResponse {

    private Long id;
    private Long assignmentId;
    private Long studentId;
    private String studentName;
    private String content;
    private String fileUrl;
    private Instant submittedAt;
    private BigDecimal marksObtained;
    private String feedback;
    private String status;
}
