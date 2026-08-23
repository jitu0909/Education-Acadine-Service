package com.acadine.education.parent.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CreateParentLoginRequest {

    @NotBlank(message = "Parent email is required")
    @Email(message = "Enter a valid email address")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    @Size(max = 80, message = "First name must be 80 characters or less")
    private String firstName;

    @Size(max = 80, message = "Last name must be 80 characters or less")
    private String lastName;
}
