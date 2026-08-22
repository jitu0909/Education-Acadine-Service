package com.acadine.education.assignment.repository;

import com.acadine.education.assignment.entity.Assignment;
import com.acadine.education.common.repository.TenantAwareRepository;

import java.util.List;

public interface AssignmentRepository extends TenantAwareRepository<Assignment> {

    @Override
    default String getEntityName() {
        return "Assignment";
    }

    List<Assignment> findAllByTenantIdOrderByCreatedAtDesc(Long tenantId);

    List<Assignment> findAllByTenantIdAndBatchIdOrderByCreatedAtDesc(Long tenantId, Long batchId);
}
