package com.acadine.education.assessment.repository;

import com.acadine.education.assessment.entity.Exam;
import com.acadine.education.common.repository.TenantAwareRepository;

public interface ExamRepository extends TenantAwareRepository<Exam> {

    @Override
    default String getEntityName() {
        return "Test";
    }

    java.util.List<Exam> findAllByTenantIdOrderByCreatedAtDesc(Long tenantId);

    java.util.List<Exam> findAllByTenantIdAndBatchIdOrderByScheduledAtDesc(Long tenantId, Long batchId);
}
