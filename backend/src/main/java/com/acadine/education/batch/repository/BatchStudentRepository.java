package com.acadine.education.batch.repository;

import com.acadine.education.batch.entity.BatchStudent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BatchStudentRepository extends JpaRepository<BatchStudent, Long> {

    List<BatchStudent> findAllByTenantIdAndBatchId(Long tenantId, Long batchId);

    Optional<BatchStudent> findByTenantIdAndBatchIdAndStudentId(
        Long tenantId, Long batchId, Long studentId);

    boolean existsByTenantIdAndBatchIdAndStudentId(
        Long tenantId, Long batchId, Long studentId);
}
