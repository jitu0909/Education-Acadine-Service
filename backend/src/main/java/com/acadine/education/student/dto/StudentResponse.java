package com.acadine.education.student.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.time.LocalDate;

@Data
@Builder
public class StudentResponse {

    private Long id;
    private String name;
    private String mobile;
    private String parentMobile;
    private String parentEmail;
    private Long batchId;
    private String batchName;
    private LocalDate admissionDate;
    private String status;
    private Instant createdAt;
    private String loginEmail;
    private Boolean hasLogin;
    private Boolean hasParentLogin;
    private String parentLoginEmail;
    private String parentFirstName;
    private String parentLastName;
}
