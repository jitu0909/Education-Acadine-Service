package com.acadine.education.fee.repository;

import com.acadine.education.common.repository.TenantAwareRepository;
import com.acadine.education.fee.entity.RecurringFeePlan;

import java.util.List;

public interface RecurringFeePlanRepository extends TenantAwareRepository<RecurringFeePlan> {

    @Override
    default String getEntityName() {
        return "Recurring fee plan";
    }

    List<RecurringFeePlan> findAllByTenantIdAndStatusOrderByCreatedAtDesc(
            Long tenantId, String status);

    List<RecurringFeePlan> findAllByTenantIdAndStudentId(Long tenantId, Long studentId);
}
