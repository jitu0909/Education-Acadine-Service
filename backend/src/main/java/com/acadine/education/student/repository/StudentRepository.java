package com.acadine.education.student.repository;

import com.acadine.education.common.repository.TenantAwareRepository;
import com.acadine.education.student.entity.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface StudentRepository extends TenantAwareRepository<Student> {

    @Override
    default String getEntityName() {
        return "Student";
    }

    Page<Student> findAllByTenantId(Long tenantId, Pageable pageable);

    Page<Student> findAllByTenantIdAndBatchId(Long tenantId, Long batchId, Pageable pageable);

    @Query("SELECT s FROM Student s WHERE s.tenantId = :tenantId AND " +
           "LOWER(s.name) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<Student> searchByTenantId(@Param("tenantId") Long tenantId,
                                   @Param("search") String search,
                                   Pageable pageable);

    long countByTenantIdAndStatus(Long tenantId, String status);

    java.util.List<Student> findAllByTenantIdAndBatchIdAndStatus(
        Long tenantId, Long batchId, String status);

    java.util.List<Student> findAllByTenantIdAndStatus(Long tenantId, String status);
}
