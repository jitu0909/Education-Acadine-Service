package com.acadine.education.material.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class MaterialResponse {

    private Long id;
    private String title;
    private String description;
    private Long courseId;
    private String courseName;
    private Long subjectId;
    private String subjectName;
    private Long batchId;
    private String batchName;
    private String fileUrl;
    private Instant createdAt;
}
