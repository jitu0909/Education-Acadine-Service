package com.acadine.education.fee.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
public class RecurringFeePlanResponse {

    private Long id;
    private Long studentId;
    private String studentName;
    private String title;
    private BigDecimal amount;
    private Integer dueDayOfMonth;
    private String status;
    private String lastGeneratedPeriod;
    private Instant createdAt;
}
