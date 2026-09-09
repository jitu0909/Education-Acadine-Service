package com.acadine.education.tenant.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class InstituteContactResponse {
    private String name;
    private String phone;
    private String email;
}
