package com.acadine.education.teacher.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateTeacherRequest {

    @NotBlank(message = "Name is required")
    private String name;

    private String email;
    private String mobile;
    private String qualification;
    private boolean createLogin;
    private String password;
}
