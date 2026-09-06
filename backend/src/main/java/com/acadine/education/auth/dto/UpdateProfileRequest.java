package com.acadine.education.auth.dto;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateProfileRequest {

    @Size(min = 1, max = 100)
    private String firstName;

    @Size(max = 100)
    private String lastName;

    private String currentPassword;
    private String newPassword;
}
