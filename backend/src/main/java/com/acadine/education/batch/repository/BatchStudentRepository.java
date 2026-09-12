package com.acadine.education.batch.repository;

import com.acadine.education.batch.entity.BatchStudent;
import com.acadine.education.common.repository.TenantAwareRepository;

import java.util.List;
import java.util.Optional;

public interface BatchStudentRepository extends TenantAwareRepository<BatchStudent> {

    List<BatchStudent> findAllByTenantIdAndBatchId(Long tenantId, Long batchId);

    Optional<BatchStudent> findByTenantIdAndBatchIdAndStudentId(
        Long tenantId, Long batchId, Long studentId);

    boolean existsByTenantIdAndBatchIdAndStudentId(
        Long tenantId, Long batchId, Long studentId);

    List<BatchStudent> findAllByTenantIdAndStudentIdAndStatus(
        Long tenantId, Long studentId, String status);

    List<BatchStudent> findAllByTenantIdAndStudentId(Long tenantId, Long studentId);
}
