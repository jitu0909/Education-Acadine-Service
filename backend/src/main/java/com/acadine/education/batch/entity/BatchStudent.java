package com.acadine.education.batch.entity;

import com.acadine.education.common.entity.BaseTenantEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "batch_students")
@Getter
@Setter
public class BatchStudent extends BaseTenantEntity {

    @Column(name = "batch_id", nullable = false)
    private Long batchId;

    @Column(name = "student_id", nullable = false)
    private Long studentId;

    @Column(name = "enrolled_at", nullable = false)
    private Instant enrolledAt = Instant.now();

    @Column(nullable = false)
    private String status = "ACTIVE";
}
