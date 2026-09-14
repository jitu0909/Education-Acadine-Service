package com.acadine.education.student.repository;

import com.acadine.education.common.repository.TenantAwareRepository;
import com.acadine.education.student.entity.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface StudentRepository extends TenantAwareRepository<Student> {

    @Override
    default String getEntityName() {
        return "Student";
    }

    Page<Student> findAllByTenantId(Long tenantId, Pageable pageable);

    Page<Student> findAllByTenantIdAndBatchId(Long tenantId, Long batchId, Pageable pageable);

    @Query("SELECT DISTINCT s FROM Student s WHERE s.tenantId = :tenantId AND s.status = 'ACTIVE' AND s.id IN (" +
           "SELECT bs.studentId FROM BatchStudent bs WHERE bs.tenantId = :tenantId AND bs.batchId = :batchId " +
           "AND bs.status = 'ACTIVE')")
    Page<Student> findAllEnrolledInBatch(@Param("tenantId") Long tenantId,
                                         @Param("batchId") Long batchId,
                                         Pageable pageable);

    @Query("SELECT s FROM Student s WHERE s.tenantId = :tenantId AND s.status = 'ACTIVE' AND s.id IN (" +
           "SELECT bs.studentId FROM BatchStudent bs WHERE bs.tenantId = :tenantId AND bs.batchId = :batchId " +
           "AND bs.status = 'ACTIVE') ORDER BY s.name ASC")
    List<Student> findAllActiveEnrolledInBatch(@Param("tenantId") Long tenantId,
                                               @Param("batchId") Long batchId);

    @Query("SELECT DISTINCT s FROM Student s WHERE s.tenantId = :tenantId AND s.status = 'ACTIVE' AND s.id IN (" +
           "SELECT bs.studentId FROM BatchStudent bs WHERE bs.tenantId = :tenantId AND bs.batchId IN :batchIds " +
           "AND bs.status = 'ACTIVE')")
    Page<Student> findAllEnrolledInBatches(@Param("tenantId") Long tenantId,
                                           @Param("batchIds") List<Long> batchIds,
                                           Pageable pageable);

    @Query("SELECT DISTINCT s FROM Student s WHERE s.tenantId = :tenantId AND s.status = 'ACTIVE' AND s.id IN (" +
           "SELECT bs.studentId FROM BatchStudent bs WHERE bs.tenantId = :tenantId AND bs.batchId = :batchId " +
           "AND bs.status = 'ACTIVE') AND (" +
           "LOWER(s.name) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "COALESCE(s.mobile, '') LIKE CONCAT('%', :search, '%') OR " +
           "COALESCE(s.parentMobile, '') LIKE CONCAT('%', :search, '%') OR " +
           "(:digits <> '' AND (" +
           "COALESCE(s.mobile, '') LIKE CONCAT('%', :digits, '%') OR " +
           "COALESCE(s.parentMobile, '') LIKE CONCAT('%', :digits, '%'))))")
    Page<Student> searchEnrolledInBatch(@Param("tenantId") Long tenantId,
                                        @Param("batchId") Long batchId,
                                        @Param("search") String search,
                                        @Param("digits") String digits,
                                        Pageable pageable);

    @Query("SELECT DISTINCT s FROM Student s WHERE s.tenantId = :tenantId AND s.status = 'ACTIVE' AND s.id IN (" +
           "SELECT bs.studentId FROM BatchStudent bs WHERE bs.tenantId = :tenantId AND bs.batchId IN :batchIds " +
           "AND bs.status = 'ACTIVE') AND (" +
           "LOWER(s.name) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "COALESCE(s.mobile, '') LIKE CONCAT('%', :search, '%') OR " +
           "COALESCE(s.parentMobile, '') LIKE CONCAT('%', :search, '%') OR " +
           "(:digits <> '' AND (" +
           "COALESCE(s.mobile, '') LIKE CONCAT('%', :digits, '%') OR " +
           "COALESCE(s.parentMobile, '') LIKE CONCAT('%', :digits, '%'))))")
    Page<Student> searchEnrolledInBatches(@Param("tenantId") Long tenantId,
                                            @Param("batchIds") List<Long> batchIds,
                                            @Param("search") String search,
                                            @Param("digits") String digits,
                                            Pageable pageable);

    @Query("SELECT s FROM Student s WHERE s.tenantId = :tenantId AND (" +
           "LOWER(s.name) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "COALESCE(s.mobile, '') LIKE CONCAT('%', :search, '%') OR " +
           "COALESCE(s.parentMobile, '') LIKE CONCAT('%', :search, '%') OR " +
           "(:digits <> '' AND (" +
           "COALESCE(s.mobile, '') LIKE CONCAT('%', :digits, '%') OR " +
           "COALESCE(s.parentMobile, '') LIKE CONCAT('%', :digits, '%'))))")
    Page<Student> searchByTenantId(@Param("tenantId") Long tenantId,
                                   @Param("search") String search,
                                   @Param("digits") String digits,
                                   Pageable pageable);

    long countByTenantIdAndStatus(Long tenantId, String status);

    java.util.List<Student> findAllByTenantIdAndBatchIdAndStatus(
        Long tenantId, Long batchId, String status);

    Page<Student> findAllByTenantIdAndIdInAndStatus(
        Long tenantId, List<Long> ids, String status, Pageable pageable);

    List<Student> findAllByTenantIdAndIdInAndStatusOrderByNameAsc(
        Long tenantId, List<Long> ids, String status);

    java.util.List<Student> findAllByTenantIdAndStatus(Long tenantId, String status);

    Optional<Student> findByTenantIdAndUserIdAndStatus(Long tenantId, Long userId, String status);

    Optional<Student> findByTenantIdAndUserId(Long tenantId, Long userId);

    List<Student> findAllByStatusAndUserIdIsNotNull(String status);

    Page<Student> findAllByTenantIdAndBatchIdIn(Long tenantId, List<Long> batchIds, Pageable pageable);

    long countByTenantIdAndBatchIdInAndStatus(Long tenantId, List<Long> batchIds, String status);

    @Query("SELECT s FROM Student s WHERE s.tenantId = :tenantId AND s.batchId IN :batchIds AND (" +
           "LOWER(s.name) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "COALESCE(s.mobile, '') LIKE CONCAT('%', :search, '%') OR " +
           "COALESCE(s.parentMobile, '') LIKE CONCAT('%', :search, '%') OR " +
           "(:digits <> '' AND (" +
           "COALESCE(s.mobile, '') LIKE CONCAT('%', :digits, '%') OR " +
           "COALESCE(s.parentMobile, '') LIKE CONCAT('%', :digits, '%'))))")
    Page<Student> searchByTenantIdAndBatchIdIn(@Param("tenantId") Long tenantId,
                                               @Param("batchIds") List<Long> batchIds,
                                               @Param("search") String search,
                                               @Param("digits") String digits,
                                               Pageable pageable);
}
