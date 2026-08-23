package com.acadine.education.assessment.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

import java.util.List;

@Data
public class BulkExamResultsRequest {

    @NotEmpty(message = "Enter marks for at least one student")
    @Valid
    private List<ExamResultEntryRequest> results;
}
