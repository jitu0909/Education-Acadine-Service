package com.acadine.education.assessment.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
public class ExamResponse {

    private Long id;
    private Long batchId;
    private String batchName;
    private Long subjectId;
    private String subjectName;
    private String title;
    private String description;
    private String topic;
    private Instant scheduledAt;
    private BigDecimal maxMarks;
    private String status;
    private Instant createdAt;
    private long resultCount;
}
