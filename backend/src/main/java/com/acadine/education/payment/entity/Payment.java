package com.acadine.education.payment.entity;

import com.acadine.education.common.entity.BaseTenantEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "payments")
@Getter
@Setter
public class Payment extends BaseTenantEntity {

    @Column(name = "fee_id", nullable = false)
    private Long feeId;

    @Column(nullable = false)
    private BigDecimal amount;

    @Column(name = "payment_method")
    private String paymentMethod;

    @Column(name = "transaction_ref")
    private String transactionRef;

    @Column(name = "paid_at", nullable = false)
    private Instant paidAt = Instant.now();

    @Column(nullable = false)
    private String status = "COMPLETED";
}
