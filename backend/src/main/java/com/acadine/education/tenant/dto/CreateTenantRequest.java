package com.acadine.education.tenant.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateTenantRequest {

    @NotBlank(message = "Institute name is required")
    private String name;

    @NotBlank(message = "Institute code is required")
    private String code;

    private String email;
    private String phone;
    private String address;
    private String primaryColor;

    @NotNull(message = "Plan is required")
    private Long planId;

    @NotBlank(message = "Admin email is required")
    @Email(message = "Invalid admin email")
    private String adminEmail;

    @NotBlank(message = "Admin password is required")
    private String adminPassword;

    @NotBlank(message = "Admin first name is required")
    private String adminFirstName;

    private String adminLastName;
}
