package com.acadine.education.student.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class StudentAttendanceHistoryResponse {
    /** Primary batch (legacy). */
    private Long batchId;
    private String batchName;
    /** Flat list of all records (legacy aggregate view). */
    private List<StudentAttendanceEntry> records;
    private long presentCount;
    private long absentCount;
    private long lateCount;
    /** Attendance grouped by batch / course. */
    private List<BatchAttendanceSection> batches;

    @Data
    @Builder
    public static class BatchAttendanceSection {
        private Long batchId;
        private String batchName;
        private Long courseId;
        private String courseName;
        private List<StudentAttendanceEntry> records;
        private long presentCount;
        private long absentCount;
        private long lateCount;
    }

    @Data
    @Builder
    public static class StudentAttendanceEntry {
        private String date;
        private String status;
        private Long batchId;
        private String batchName;
        private Long subjectId;
        private String subjectName;
    }
}
