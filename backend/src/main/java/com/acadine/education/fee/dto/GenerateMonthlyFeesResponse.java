package com.acadine.education.fee.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class GenerateMonthlyFeesResponse {

    private String period;
    private int feesCreated;
}
