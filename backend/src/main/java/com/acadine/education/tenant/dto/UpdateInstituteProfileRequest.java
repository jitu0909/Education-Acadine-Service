package com.acadine.education.tenant.dto;

import lombok.Data;

@Data
public class UpdateInstituteProfileRequest {

    private String name;
    private String email;
    private String phone;
    private String address;
    private String logoUrl;
    private String primaryColor;
}
