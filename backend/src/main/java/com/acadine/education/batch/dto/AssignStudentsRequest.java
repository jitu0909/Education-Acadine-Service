package com.acadine.education.batch.dto;

import lombok.Data;

import java.util.List;

@Data
public class AssignStudentsRequest {
    private List<Long> studentIds;
}
