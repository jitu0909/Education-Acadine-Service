package com.acadine.education.course.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class CourseResponse {

    private Long id;
    private String name;
    private String description;
    private String status;
    private int subjectCount;
    private Instant createdAt;
}
