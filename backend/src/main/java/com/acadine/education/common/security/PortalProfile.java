package com.acadine.education.common.security;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class PortalProfile {
    private final Long teacherId;
    private final Long studentId;
    private final Long batchId;
}
