package com.acadine.education.tenant.entity;

import com.acadine.education.common.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.util.Map;

@Entity
@Table(name = "plans")
@Getter
@Setter
public class Plan extends BaseEntity {

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private BigDecimal price;

    @Column(name = "billing_cycle", nullable = false)
    private String billingCycle = "MONTHLY";

    @Column(name = "max_students", nullable = false)
    private Integer maxStudents;

    @Column(name = "max_teachers", nullable = false)
    private Integer maxTeachers;

    @JdbcTypeCode(SqlTypes.JSON)
    private Map<String, Object> features;

    @Column(nullable = false)
    private String status = "ACTIVE";
}
