package com.acadine.education.assignment.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class EvaluateSubmissionRequest {

    @NotNull(message = "Marks are required")
    private BigDecimal marksObtained;

    private String feedback;
}
