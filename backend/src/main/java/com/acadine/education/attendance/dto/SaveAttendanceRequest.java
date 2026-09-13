package com.acadine.education.attendance.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class SaveAttendanceRequest {

    @NotNull(message = "Date is required")
    private LocalDate date;

    @NotNull(message = "Subject is required")
    private Long subjectId;

    @NotNull(message = "Records are required")
    private List<AttendanceEntry> records;

    @Data
    public static class AttendanceEntry {
        @NotNull
        private Long studentId;

        @NotBlank
        private String status;
    }
}
