package com.acadine.education.parent.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ParentChildSummaryResponse {

    private Long studentId;
    private String studentName;
    private String batchName;
}
