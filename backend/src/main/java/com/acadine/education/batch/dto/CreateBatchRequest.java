package com.acadine.education.batch.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class CreateBatchRequest {

    @NotNull(message = "Course is required")
    private Long courseId;

    private Long teacherId;

    @NotBlank(message = "Batch name is required")
    private String name;

    private LocalDate startDate;
    private LocalDate endDate;
    private String classStartTime;
    private String classEndTime;
    private List<BatchSubjectTeacherAssignment> subjectTeachers;
}
