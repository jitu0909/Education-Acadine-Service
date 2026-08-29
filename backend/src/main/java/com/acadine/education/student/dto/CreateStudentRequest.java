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
    private String parentEmail;
    private Long batchId;
    private LocalDate admissionDate;

    /** Login email — required when createLogin is true */
    private String email;
    private boolean createLogin;
    private String password;
}
