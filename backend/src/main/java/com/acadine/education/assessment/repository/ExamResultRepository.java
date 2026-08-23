package com.acadine.education.assessment.repository;

import com.acadine.education.assessment.entity.ExamResult;
import com.acadine.education.common.repository.TenantAwareRepository;

public interface ExamResultRepository extends TenantAwareRepository<ExamResult> {

    @Override
    default String getEntityName() {
        return "Result";
    }

    java.util.List<ExamResult> findAllByTenantIdAndTestIdOrderByCreatedAtDesc(Long tenantId, Long testId);

    java.util.List<ExamResult> findAllByTenantIdAndStudentIdOrderByCreatedAtDesc(Long tenantId, Long studentId);

    java.util.Optional<ExamResult> findByTenantIdAndTestIdAndStudentId(
        Long tenantId, Long testId, Long studentId);

    java.util.Optional<ExamResult> findByPublicReportToken(String publicReportToken);

    long countByTenantIdAndTestId(Long tenantId, Long testId);
}
