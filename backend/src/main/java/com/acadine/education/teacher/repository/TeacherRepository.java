package com.acadine.education.teacher.repository;

import com.acadine.education.common.repository.TenantAwareRepository;
import com.acadine.education.teacher.entity.Teacher;

public interface TeacherRepository extends TenantAwareRepository<Teacher> {

    @Override
    default String getEntityName() {
        return "Teacher";
    }

    long countByTenantIdAndStatus(Long tenantId, String status);
}
