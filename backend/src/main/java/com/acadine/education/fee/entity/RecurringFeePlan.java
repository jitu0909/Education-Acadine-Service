package com.acadine.education.fee.entity;

import com.acadine.education.common.entity.BaseTenantEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "recurring_fee_plans")
@Getter
@Setter
public class RecurringFeePlan extends BaseTenantEntity {

    @Column(name = "student_id", nullable = false)
    private Long studentId;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private BigDecimal amount;

    @Column(name = "due_day_of_month", nullable = false)
    private Integer dueDayOfMonth;

    @Column(nullable = false)
    private String status = "ACTIVE";

    @Column(name = "last_generated_period", length = 7)
    private String lastGeneratedPeriod;
}
