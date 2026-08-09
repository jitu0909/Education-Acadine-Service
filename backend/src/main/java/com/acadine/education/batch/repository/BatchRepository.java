package com.acadine.education.batch.repository;

import com.acadine.education.common.repository.TenantAwareRepository;
import com.acadine.education.batch.entity.Batch;

public interface BatchRepository extends TenantAwareRepository<Batch> {

    @Override
    default String getEntityName() {
        return "Batch";
    }

    long countByTenantIdAndStatus(Long tenantId, String status);
}
