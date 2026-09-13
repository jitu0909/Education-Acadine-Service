package com.acadine.education.attendance.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
@Builder
public class BatchAttendanceResponse {

    private Long batchId;
    private String batchName;
    private Long subjectId;
    private String subjectName;
    private LocalDate date;
    private List<AttendanceRecordResponse> records;
    private int presentCount;
    private int absentCount;
    private int lateCount;
}
