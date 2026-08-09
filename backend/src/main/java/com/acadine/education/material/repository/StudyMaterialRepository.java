package com.acadine.education.material.repository;

import com.acadine.education.common.repository.TenantAwareRepository;
import com.acadine.education.material.entity.StudyMaterial;

import java.util.List;

public interface StudyMaterialRepository extends TenantAwareRepository<StudyMaterial> {

    @Override
    default String getEntityName() {
        return "Study Material";
    }

    List<StudyMaterial> findAllByTenantIdOrderByCreatedAtDesc(Long tenantId);
}
