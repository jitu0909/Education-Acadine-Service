package com.acadine.education.attendance;

import com.acadine.education.attendance.dto.AttendanceRecordResponse;
import com.acadine.education.attendance.dto.BatchAttendanceResponse;
import com.acadine.education.attendance.dto.SaveAttendanceRequest;
import com.acadine.education.attendance.entity.Attendance;
import com.acadine.education.attendance.repository.AttendanceRepository;
import com.acadine.education.batch.entity.Batch;
import com.acadine.education.batch.entity.BatchStudent;
import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.batch.repository.BatchStudentRepository;
import com.acadine.education.common.exception.ResourceNotFoundException;
import com.acadine.education.common.security.BatchAccessService;
import com.acadine.education.common.security.UserPrincipal;
import com.acadine.education.notification.NotificationService;
import com.acadine.education.student.entity.Student;
import com.acadine.education.student.repository.StudentRepository;
import com.acadine.education.user.entity.UserRole;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final BatchRepository batchRepository;
    private final BatchStudentRepository batchStudentRepository;
    private final StudentRepository studentRepository;
    private final BatchAccessService batchAccessService;
    private final NotificationService notificationService;

    public BatchAttendanceResponse getBatchAttendance(
            UserPrincipal principal, Long batchId, LocalDate date) {
        if (principal.getRole() == UserRole.STUDENT) {
            throw new AccessDeniedException("Students cannot view batch attendance sheets");
        }

        Long tenantId = attendanceRepository.requireTenantId();
        Batch batch = batchRepository.findByIdAndTenantId(batchId, tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Batch", batchId));
        batchAccessService.assertCanAccessBatch(principal, batch);
        validateAttendanceDate(batch, date);

        List<Student> students = loadActiveStudentsEnrolledInBatch(tenantId, batchId);

        List<Attendance> existing = attendanceRepository
            .findAllByTenantIdAndBatchIdAndDate(tenantId, batchId, date);
        Map<Long, Attendance> byStudent = existing.stream()
            .collect(Collectors.toMap(Attendance::getStudentId, a -> a));

        List<AttendanceRecordResponse> records = students.stream()
            .map(s -> {
                Attendance att = byStudent.get(s.getId());
                return AttendanceRecordResponse.builder()
                    .studentId(s.getId())
                    .studentName(s.getName())
                    .status(att != null ? att.getStatus() : "UNMARKED")
                    .attendanceId(att != null ? att.getId() : null)
                    .build();
            })
            .toList();

        int present = (int) records.stream().filter(r -> "PRESENT".equals(r.getStatus())).count();
        int absent = (int) records.stream().filter(r -> "ABSENT".equals(r.getStatus())).count();
        int late = (int) records.stream().filter(r -> "LATE".equals(r.getStatus())).count();

        return BatchAttendanceResponse.builder()
            .batchId(batchId)
            .batchName(batch.getName())
            .date(date)
            .records(records)
            .presentCount(present)
            .absentCount(absent)
            .lateCount(late)
            .build();
    }

    @Transactional
    public BatchAttendanceResponse saveBatchAttendance(
            UserPrincipal principal, Long batchId, SaveAttendanceRequest request, Long markedBy) {
        if (principal.getRole() == UserRole.STUDENT) {
            throw new AccessDeniedException("Students cannot mark attendance");
        }

        Long tenantId = attendanceRepository.requireTenantId();
        Batch batch = batchRepository.findByIdAndTenantId(batchId, tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Batch", batchId));
        batchAccessService.assertCanAccessBatch(principal, batch);
        validateAttendanceDate(batch, request.getDate());

        for (SaveAttendanceRequest.AttendanceEntry entry : request.getRecords()) {
            Student student = studentRepository.findByIdAndTenantId(entry.getStudentId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", entry.getStudentId()));
            boolean enrolled = batchStudentRepository
                .findByTenantIdAndBatchIdAndStudentId(tenantId, batchId, entry.getStudentId())
                .filter(bs -> "ACTIVE".equals(bs.getStatus()))
                .isPresent();
            if (!enrolled) {
                throw new IllegalArgumentException(
                    student.getName() + " is not enrolled in this batch");
            }

            if ("UNMARKED".equalsIgnoreCase(entry.getStatus())) {
                attendanceRepository.findByTenantIdAndBatchIdAndStudentIdAndDate(
                        tenantId, batchId, entry.getStudentId(), request.getDate())
                    .ifPresent(attendanceRepository::delete);
                continue;
            }

            if (!List.of("PRESENT", "ABSENT", "LATE").contains(entry.getStatus())) {
                throw new IllegalArgumentException("Invalid attendance status: " + entry.getStatus());
            }

            Attendance attendance = attendanceRepository
                .findByTenantIdAndBatchIdAndStudentIdAndDate(
                    tenantId, batchId, entry.getStudentId(), request.getDate())
                .orElse(new Attendance());

            String previousStatus = attendance.getId() != null ? attendance.getStatus() : null;

            attendance.setBatchId(batchId);
            attendance.setStudentId(entry.getStudentId());
            attendance.setDate(request.getDate());
            attendance.setStatus(entry.getStatus());
            attendance.setMarkedBy(markedBy);
            attendanceRepository.save(attendance);

            if ("ABSENT".equals(entry.getStatus()) && !"ABSENT".equals(previousStatus)) {
                notificationService.notifyStudentAbsent(student, batch, request.getDate(), tenantId);
            }
        }

        return getBatchAttendance(principal, batchId, request.getDate());
    }

    private List<Student> loadActiveStudentsEnrolledInBatch(Long tenantId, Long batchId) {
        List<Long> studentIds = batchStudentRepository.findAllByTenantIdAndBatchId(tenantId, batchId).stream()
            .filter(bs -> "ACTIVE".equals(bs.getStatus()))
            .map(BatchStudent::getStudentId)
            .distinct()
            .toList();
        if (studentIds.isEmpty()) {
            return List.of();
        }
        return studentRepository.findAllByTenantIdAndIdInAndStatusOrderByNameAsc(
                tenantId, studentIds, "ACTIVE");
    }

    private void validateAttendanceDate(Batch batch, LocalDate date) {
        if (date.isAfter(LocalDate.now())) {
            throw new IllegalArgumentException("Attendance cannot be marked for future dates");
        }
        LocalDate earliest = batch.getStartDate();
        if (earliest != null && date.isBefore(earliest)) {
            throw new IllegalArgumentException(
                "Attendance cannot be marked before batch start date (" + earliest + ")");
        }
    }
}
