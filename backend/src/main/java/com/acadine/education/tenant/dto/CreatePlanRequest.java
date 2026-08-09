package com.acadine.education.tenant.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.math.BigDecimal;
import java.util.Map;

@Data
public class CreatePlanRequest {

    @NotBlank(message = "Plan name is required")
    private String name;

    private BigDecimal price;
    private String billingCycle = "MONTHLY";
    private Integer maxStudents = 100;
    private Integer maxTeachers = 10;
    private Map<String, Object> features;
}
