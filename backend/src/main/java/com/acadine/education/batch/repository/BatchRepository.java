package com.acadine.education.batch.repository;

import com.acadine.education.common.repository.TenantAwareRepository;
import com.acadine.education.batch.entity.Batch;

import java.util.List;
import java.util.Optional;

public interface BatchRepository extends TenantAwareRepository<Batch> {

    @Override
    default String getEntityName() {
        return "Batch";
    }

    long countByTenantIdAndStatus(Long tenantId, String status);

    List<Batch> findAllByTenantIdAndTeacherIdAndStatus(Long tenantId, Long teacherId, String status);

    List<Batch> findAllByTenantIdAndIdInAndStatus(Long tenantId, List<Long> ids, String status);

    List<Batch> findAllByTenantIdAndCourseId(Long tenantId, Long courseId);

    long countByTenantIdAndTeacherIdAndStatus(Long tenantId, Long teacherId, String status);
}
