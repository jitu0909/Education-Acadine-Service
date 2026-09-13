package com.acadine.education.attendance.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AttendanceSubjectResponse {

    private Long id;
    private String name;
}
