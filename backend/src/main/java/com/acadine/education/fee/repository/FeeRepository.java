package com.acadine.education.fee.repository;

import com.acadine.education.common.repository.TenantAwareRepository;
import com.acadine.education.fee.entity.Fee;

import java.util.List;

public interface FeeRepository extends TenantAwareRepository<Fee> {

    @Override
    default String getEntityName() {
        return "Fee";
    }

    List<Fee> findAllByTenantIdOrderByCreatedAtDesc(Long tenantId);

    List<Fee> findAllByTenantIdAndStudentIdOrderByCreatedAtDesc(Long tenantId, Long studentId);

    List<Fee> findAllByTenantIdAndStatusOrderByDueDateAsc(Long tenantId, String status);

    long countByTenantIdAndStatus(Long tenantId, String status);
}
