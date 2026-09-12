package com.acadine.education.batch.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class BatchSubjectTeacherAssignment {

    @NotNull(message = "Subject is required")
    private Long subjectId;

    private Long teacherId;
}
