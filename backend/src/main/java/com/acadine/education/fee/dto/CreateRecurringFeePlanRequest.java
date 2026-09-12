package com.acadine.education.fee.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class CreateRecurringFeePlanRequest {

    @NotBlank(message = "Title is required")
    private String title;

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Amount must be greater than zero")
    private BigDecimal amount;

    @NotNull(message = "Due day is required")
    @Min(value = 1, message = "Due day must be between 1 and 28")
    @Max(value = 28, message = "Due day must be between 1 and 28")
    private Integer dueDayOfMonth;

    /** When true, creates a plan for every active student. */
    private boolean applyToAllStudents = true;

    /** Used when applyToAllStudents is false (single student — legacy). */
    private Long studentId;

    /** Used when applyToAllStudents is false (multiple students). */
    private List<Long> studentIds;
}
