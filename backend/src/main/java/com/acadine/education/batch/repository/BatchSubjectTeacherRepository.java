package com.acadine.education.batch.repository;

import com.acadine.education.batch.entity.BatchSubjectTeacher;
import com.acadine.education.common.repository.TenantAwareRepository;

import java.util.List;
import java.util.Optional;

public interface BatchSubjectTeacherRepository extends TenantAwareRepository<BatchSubjectTeacher> {

    @Override
    default String getEntityName() {
        return "BatchSubjectTeacher";
    }

    List<BatchSubjectTeacher> findAllByTenantIdAndBatchId(Long tenantId, Long batchId);

    List<BatchSubjectTeacher> findAllByTenantIdAndBatchIdAndStatus(
        Long tenantId, Long batchId, String status);

    List<BatchSubjectTeacher> findAllByTenantIdAndTeacherIdAndStatus(
        Long tenantId, Long teacherId, String status);

    Optional<BatchSubjectTeacher> findByTenantIdAndBatchIdAndSubjectId(
        Long tenantId, Long batchId, Long subjectId);
}
