package com.acadine.education.subject.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class SubjectResponse {

    private Long id;
    private Long courseId;
    private String name;
    private String description;
    private String status;
    private Instant createdAt;
}
