package com.acadine.education.common.security;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class PortalProfile {
    private final Long teacherId;
    private final Long studentId;
    private final Long batchId;
    @Builder.Default
    private final List<Long> linkedStudentIds = List.of();
}
