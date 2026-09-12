package com.acadine.education.batch.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
public class BatchResponse {

    private Long id;
    private Long courseId;
    private String courseName;
    private Long teacherId;
    private String teacherName;
    private String name;
    private LocalDate startDate;
    private LocalDate endDate;
    private String classStartTime;
    private String classEndTime;
    private String status;
    private int studentCount;
    private Instant createdAt;
    private List<BatchSubjectTeacherResponse> subjectTeachers;
}
