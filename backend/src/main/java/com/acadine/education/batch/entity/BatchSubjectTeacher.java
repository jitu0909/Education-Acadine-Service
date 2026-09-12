package com.acadine.education.batch.entity;

import com.acadine.education.common.entity.BaseTenantEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "batch_subject_teachers")
@Getter
@Setter
public class BatchSubjectTeacher extends BaseTenantEntity {

    @Column(name = "batch_id", nullable = false)
    private Long batchId;

    @Column(name = "subject_id", nullable = false)
    private Long subjectId;

    @Column(name = "teacher_id")
    private Long teacherId;

    @Column(nullable = false)
    private String status = "ACTIVE";
}
