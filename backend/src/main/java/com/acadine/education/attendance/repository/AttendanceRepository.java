package com.acadine.education.attendance.repository;

import com.acadine.education.attendance.entity.Attendance;
import com.acadine.education.common.repository.TenantAwareRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRepository extends TenantAwareRepository<Attendance> {

    @Override
    default String getEntityName() {
        return "Attendance";
    }

    List<Attendance> findAllByTenantIdAndBatchIdAndSubjectIdAndDate(
        Long tenantId, Long batchId, Long subjectId, LocalDate date);

    Optional<Attendance> findByTenantIdAndBatchIdAndSubjectIdAndStudentIdAndDate(
        Long tenantId, Long batchId, Long subjectId, Long studentId, LocalDate date);

    List<Attendance> findAllByTenantIdAndBatchIdAndDate(
        Long tenantId, Long batchId, LocalDate date);

    Optional<Attendance> findByTenantIdAndBatchIdAndStudentIdAndDate(
        Long tenantId, Long batchId, Long studentId, LocalDate date);

    List<Attendance> findAllByTenantIdAndStudentIdAndDateBetweenOrderByDateDesc(
        Long tenantId, Long studentId, LocalDate from, LocalDate to);

    List<Attendance> findAllByTenantIdAndStudentId(Long tenantId, Long studentId);
}
