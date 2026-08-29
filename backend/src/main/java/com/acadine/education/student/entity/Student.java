package com.acadine.education.student.entity;

import com.acadine.education.common.entity.BaseTenantEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "students")
@Getter
@Setter
public class Student extends BaseTenantEntity {

    @Column(name = "user_id")
    private Long userId;

    @Column(nullable = false)
    private String name;

    private String mobile;

    @Column(name = "parent_mobile")
    private String parentMobile;

    @Column(name = "parent_email")
    private String parentEmail;

    @Column(name = "batch_id")
    private Long batchId;

    @Column(name = "admission_date")
    private LocalDate admissionDate;

    @Column(nullable = false)
    private String status = "ACTIVE";
}
