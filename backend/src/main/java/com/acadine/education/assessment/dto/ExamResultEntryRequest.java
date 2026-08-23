package com.acadine.education.assessment.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ExamResultEntryRequest {

    @NotNull(message = "Student is required")
    private Long studentId;

    @NotNull(message = "Marks are required")
    @DecimalMin(value = "0.0", message = "Marks cannot be negative")
    private BigDecimal marksObtained;

    @Size(max = 500, message = "Remarks must be 500 characters or less")
    private String remarks;

    @Size(max = 500, message = "Answer sheet URL must be 500 characters or less")
    private String answerSheetUrl;
}
