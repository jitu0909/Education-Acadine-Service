package com.acadine.education.teacher.entity;

import com.acadine.education.common.entity.BaseTenantEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "teachers")
@Getter
@Setter
public class Teacher extends BaseTenantEntity {

    @Column(name = "user_id")
    private Long userId;

    @Column(nullable = false)
    private String name;

    private String email;
    private String mobile;
    private String qualification;

    @Column(nullable = false)
    private String status = "ACTIVE";
}
