package com.acadine.education.parent.entity;

import com.acadine.education.common.entity.BaseTenantEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "parent_student_links")
@Getter
@Setter
public class ParentStudentLink extends BaseTenantEntity {

    @Column(name = "parent_user_id", nullable = false)
    private Long parentUserId;

    @Column(name = "student_id", nullable = false)
    private Long studentId;
}
