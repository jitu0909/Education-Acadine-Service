package com.acadine.education.batch.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class BatchSubjectTeacherResponse {

    private Long subjectId;
    private String subjectName;
    private Long teacherId;
    private String teacherName;
}
