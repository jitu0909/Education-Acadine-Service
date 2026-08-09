package com.acadine.education.subject.repository;

import com.acadine.education.common.repository.TenantAwareRepository;
import com.acadine.education.subject.entity.Subject;

import java.util.List;

public interface SubjectRepository extends TenantAwareRepository<Subject> {

    @Override
    default String getEntityName() {
        return "Subject";
    }

    List<Subject> findAllByTenantIdAndCourseId(Long tenantId, Long courseId);
}
