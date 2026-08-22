package com.acadine.education.assignment.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;

@Data
public class CreateAssignmentRequest {

    @NotNull(message = "Batch is required")
    private Long batchId;

    private Long subjectId;

    @NotBlank(message = "Title is required")
    private String title;

    private String description;

    private Instant dueDate;

    @DecimalMin(value = "0.01", message = "Max marks must be greater than zero")
    private BigDecimal maxMarks;

    private String status;
}
