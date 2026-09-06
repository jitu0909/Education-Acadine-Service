package com.acadine.education.fee.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Data
@Builder
public class FeeResponse {
    private Long id;
    private Long studentId;
    private String studentName;
    private String title;
    private BigDecimal amount;
    private BigDecimal paidAmount;
    private BigDecimal balanceDue;
    private LocalDate dueDate;
    private String status;
    private Instant createdAt;
    private boolean overdue;
    private boolean dueSoon;
}
