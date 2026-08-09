package com.acadine.education.attendance.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AttendanceRecordResponse {

    private Long studentId;
    private String studentName;
    private String status;
    private Long attendanceId;
}
