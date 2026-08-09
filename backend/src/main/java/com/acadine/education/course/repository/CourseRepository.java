package com.acadine.education.course.repository;

import com.acadine.education.common.repository.TenantAwareRepository;
import com.acadine.education.course.entity.Course;

public interface CourseRepository extends TenantAwareRepository<Course> {

    @Override
    default String getEntityName() {
        return "Course";
    }

    long countByTenantIdAndStatus(Long tenantId, String status);
}
