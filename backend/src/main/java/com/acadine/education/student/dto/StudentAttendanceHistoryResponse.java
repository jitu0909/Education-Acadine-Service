package com.acadine.education.student.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class StudentAttendanceHistoryResponse {
    private Long batchId;
    private String batchName;
    private List<StudentAttendanceEntry> records;
    private long presentCount;
    private long absentCount;
    private long lateCount;

    @Data
    @Builder
    public static class StudentAttendanceEntry {
        private String date;
        private String status;
    }
}
