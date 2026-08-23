package com.acadine.education.assessment.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;

@Data
public class CreateExamRequest {

    @NotNull(message = "Please select a batch")
    private Long batchId;

    private Long subjectId;

    @NotBlank(message = "Test title is required")
    @Size(max = 200, message = "Test title must be 200 characters or less")
    private String title;

    @Size(max = 500, message = "Description must be 500 characters or less")
    private String description;

    @Size(max = 120, message = "Topic must be 120 characters or less")
    private String topic;

    private Instant scheduledAt;

    @NotNull(message = "Max marks is required")
    @DecimalMin(value = "0.01", message = "Max marks must be greater than zero")
    private BigDecimal maxMarks;

    private String status;
}
