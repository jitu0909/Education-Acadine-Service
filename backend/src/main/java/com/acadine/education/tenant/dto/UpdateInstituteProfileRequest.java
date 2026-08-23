package com.acadine.education.tenant.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateInstituteProfileRequest {

    @NotBlank(message = "Institute name is required")
    @Size(max = 200, message = "Institute name must be 200 characters or less")
    private String name;

    @Email(message = "Enter a valid contact email")
    private String email;

    @Size(max = 20, message = "Phone must be 20 characters or less")
    private String phone;

    @Size(max = 500, message = "Address must be 500 characters or less")
    private String address;

    @Size(max = 500, message = "Logo URL must be 500 characters or less")
    private String logoUrl;

    @Size(max = 20, message = "Primary color must be 20 characters or less")
    private String primaryColor;
}
