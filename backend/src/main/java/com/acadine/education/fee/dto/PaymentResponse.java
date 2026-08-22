package com.acadine.education.fee.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
public class PaymentResponse {
    private Long id;
    private Long feeId;
    private BigDecimal amount;
    private String paymentMethod;
    private String transactionRef;
    private Instant paidAt;
    private String status;
}
