package com.acadine.education.tenant.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.Map;

@Data
@Builder
public class PlanResponse {

    private Long id;
    private String name;
    private BigDecimal price;
    private String billingCycle;
    private Integer maxStudents;
    private Integer maxTeachers;
    private Map<String, Object> features;
    private String status;
}
