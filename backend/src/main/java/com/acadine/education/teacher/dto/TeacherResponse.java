package com.acadine.education.teacher.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class TeacherResponse {

    private Long id;
    private String name;
    private String email;
    private String mobile;
    private String qualification;
    private String status;
    private Instant createdAt;
    private String loginEmail;
    private Boolean hasLogin;
}
