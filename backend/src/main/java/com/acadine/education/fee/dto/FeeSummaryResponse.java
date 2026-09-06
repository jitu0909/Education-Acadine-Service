package com.acadine.education.fee.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
public class FeeSummaryResponse {

    private long overdueCount;
    private BigDecimal overdueAmount;
    private long dueSoonCount;
    private BigDecimal dueSoonAmount;
    private List<String> overdueStudentNames;
    private List<String> dueSoonStudentNames;
    private String alertMessage;
}
