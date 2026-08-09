package com.acadine.education.material.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateMaterialRequest {

    @NotBlank(message = "Title is required")
    private String title;

    private String description;
    private Long courseId;
    private Long subjectId;
    private Long batchId;

    @NotBlank(message = "File URL is required")
    private String fileUrl;
}
