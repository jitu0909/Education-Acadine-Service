package com.acadine.education.parent.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ParentLoginResponse {

    private Long parentUserId;
    private String email;
    private String firstName;
    private String lastName;
    private boolean exists;
}
