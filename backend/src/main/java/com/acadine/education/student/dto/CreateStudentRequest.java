package com.acadine.education.student.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDate;

@Data
public class CreateStudentRequest {

    @NotBlank(message = "Name is required")
    private String name;

    private String mobile;
    private String parentMobile;
    private Long batchId;
    private LocalDate admissionDate;
}
