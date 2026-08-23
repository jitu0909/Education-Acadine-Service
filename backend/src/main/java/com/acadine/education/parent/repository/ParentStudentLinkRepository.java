package com.acadine.education.parent.repository;

import com.acadine.education.common.repository.TenantAwareRepository;
import com.acadine.education.parent.entity.ParentStudentLink;

import java.util.List;
import java.util.Optional;

public interface ParentStudentLinkRepository extends TenantAwareRepository<ParentStudentLink> {

    @Override
    default String getEntityName() {
        return "Parent link";
    }

    List<ParentStudentLink> findAllByTenantIdAndParentUserId(Long tenantId, Long parentUserId);

    List<ParentStudentLink> findAllByTenantIdAndStudentId(Long tenantId, Long studentId);

    Optional<ParentStudentLink> findByTenantIdAndParentUserIdAndStudentId(
        Long tenantId, Long parentUserId, Long studentId);

    boolean existsByTenantIdAndParentUserIdAndStudentId(
        Long tenantId, Long parentUserId, Long studentId);
}
