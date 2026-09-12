package com.acadine.education.assignment.repository;

import com.acadine.education.assignment.entity.AssignmentSubmission;
import com.acadine.education.common.repository.TenantAwareRepository;

import java.util.List;
import java.util.Optional;

public interface AssignmentSubmissionRepository extends TenantAwareRepository<AssignmentSubmission> {

    @Override
    default String getEntityName() {
        return "Assignment submission";
    }

    List<AssignmentSubmission> findAllByTenantIdAndAssignmentIdOrderBySubmittedAtDesc(
        Long tenantId, Long assignmentId);

    Optional<AssignmentSubmission> findByTenantIdAndAssignmentIdAndStudentId(
        Long tenantId, Long assignmentId, Long studentId);

    List<AssignmentSubmission> findAllByTenantIdAndStudentId(Long tenantId, Long studentId);

    long countByTenantIdAndAssignmentId(Long tenantId, Long assignmentId);
}
