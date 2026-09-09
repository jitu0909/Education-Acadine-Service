package com.acadine.education.student.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateMyStudentProfileRequest {

    @Size(max = 20, message = "Mobile number is too long")
    @Pattern(regexp = "^$|^[0-9+\\-\\s()]{7,20}$", message = "Enter a valid mobile number")
    private String mobile;
}
