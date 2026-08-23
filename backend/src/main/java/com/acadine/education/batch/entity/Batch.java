package com.acadine.education.batch.entity;

import com.acadine.education.common.entity.BaseTenantEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "batches")
@Getter
@Setter
public class Batch extends BaseTenantEntity {

    @Column(name = "course_id", nullable = false)
    private Long courseId;

    @Column(name = "teacher_id")
    private Long teacherId;

    @Column(nullable = false)
    private String name;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "class_start_time")
    private String classStartTime;

    @Column(name = "class_end_time")
    private String classEndTime;

    @Column(nullable = false)
    private String status = "ACTIVE";
}
