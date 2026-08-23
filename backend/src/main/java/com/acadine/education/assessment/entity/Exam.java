package com.acadine.education.assessment.entity;

import com.acadine.education.common.entity.BaseTenantEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "tests")
@Getter
@Setter
public class Exam extends BaseTenantEntity {

    @Column(name = "batch_id", nullable = false)
    private Long batchId;

    @Column(name = "subject_id")
    private Long subjectId;

    @Column(nullable = false)
    private String title;

    private String description;

    @Column(name = "scheduled_at")
    private Instant scheduledAt;

    @Column(name = "duration_minutes")
    private Integer durationMinutes;

    @Column(name = "max_marks")
    private BigDecimal maxMarks;

    @Column(nullable = false)
    private String status = "DRAFT";

    @Column(name = "created_by")
    private Long createdBy;

    private String topic;
}
