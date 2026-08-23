package com.acadine.education.assessment.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class TopicPerformanceResponse {

    private String topic;
    private long attemptCount;
    private BigDecimal averagePercentage;
    private boolean weak;
}
