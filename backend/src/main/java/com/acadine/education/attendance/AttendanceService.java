package com.acadine.education.attendance;

import com.acadine.education.attendance.dto.AttendanceRecordResponse;
import com.acadine.education.attendance.dto.AttendanceSubjectResponse;
import com.acadine.education.attendance.dto.BatchAttendanceResponse;
import com.acadine.education.attendance.dto.SaveAttendanceRequest;
import com.acadine.education.attendance.entity.Attendance;
import com.acadine.education.attendance.repository.AttendanceRepository;
import com.acadine.education.batch.BatchEnrollmentService;
import com.acadine.education.batch.entity.Batch;
import com.acadine.education.batch.entity.BatchSubjectTeacher;
import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.batch.repository.BatchSubjectTeacherRepository;
import com.acadine.education.common.exception.ResourceNotFoundException;
import com.acadine.education.common.security.BatchAccessService;
import com.acadine.education.common.security.UserPrincipal;
import com.acadine.education.notification.NotificationService;
import com.acadine.education.student.entity.Student;
import com.acadine.education.student.repository.StudentRepository;
import com.acadine.education.subject.entity.Subject;
import com.acadine.education.subject.repository.SubjectRepository;
import com.acadine.education.user.entity.UserRole;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final BatchRepository batchRepository;
    private final BatchEnrollmentService batchEnrollmentService;
    private final BatchSubjectTeacherRepository batchSubjectTeacherRepository;
    private final SubjectRepository subjectRepository;
    private final StudentRepository studentRepository;
    private final BatchAccessService batchAccessService;
    private final NotificationService notificationService;

    public List<AttendanceSubjectResponse> listAttendanceSubjects(
            UserPrincipal principal, Long batchId) {
        if (principal.getRole() == UserRole.STUDENT) {
            throw new AccessDeniedException("Students cannot mark attendance");
        }

        Long tenantId = attendanceRepository.requireTenantId();
        Batch batch = batchRepository.findByIdAndTenantId(batchId, tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Batch", batchId));
        batchAccessService.assertCanAccessBatch(principal, batch);

        List<Subject> courseSubjects = subjectRepository
            .findAllByTenantIdAndCourseId(tenantId, batch.getCourseId()).stream()
            .filter(subject -> "ACTIVE".equals(subject.getStatus()))
            .toList();
        if (courseSubjects.isEmpty()) {
            throw new IllegalArgumentException(
                "No subjects found for this course. Add subjects under Courses first.");
        }

        List<BatchSubjectTeacher> assignments = batchSubjectTeacherRepository
            .findAllByTenantIdAndBatchIdAndStatus(tenantId, batchId, "ACTIVE");
        Set<Long> assignedSubjectIds = assignments.stream()
            .map(BatchSubjectTeacher::getSubjectId)
            .collect(Collectors.toCollection(LinkedHashSet::new));

        List<Subject> candidates = assignedSubjectIds.isEmpty()
            ? courseSubjects
            : courseSubjects.stream()
                .filter(subject -> assignedSubjectIds.contains(subject.getId()))
                .toList();

        if (principal.getRole() == UserRole.TEACHER
            && principal.getTeacherId() != null
            && !principal.getTeacherId().equals(batch.getTeacherId())) {
            Set<Long> teacherSubjectIds = assignments.stream()
                .filter(row -> principal.getTeacherId().equals(row.getTeacherId()))
                .map(BatchSubjectTeacher::getSubjectId)
                .collect(Collectors.toCollection(LinkedHashSet::new));
            candidates = candidates.stream()
                .filter(subject -> teacherSubjectIds.contains(subject.getId()))
                .toList();
        }

        if (candidates.isEmpty()) {
            throw new IllegalArgumentException(
                "No subjects assigned for you in this batch. Ask admin to assign subject teachers.");
        }

        return candidates.stream()
            .map(subject -> AttendanceSubjectResponse.builder()
                .id(subject.getId())
                .name(subject.getName())
                .build())
            .toList();
    }

    public BatchAttendanceResponse getBatchAttendance(
            UserPrincipal principal, Long batchId, Long subjectId, LocalDate date) {
        if (principal.getRole() == UserRole.STUDENT) {
            throw new AccessDeniedException("Students cannot view batch attendance sheets");
        }

        Long tenantId = attendanceRepository.requireTenantId();
        Batch batch = batchRepository.findByIdAndTenantId(batchId, tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Batch", batchId));
        batchAccessService.assertCanAccessBatch(principal, batch);
        Subject subject = resolveAttendanceSubject(principal, batch, subjectId);
        validateAttendanceDate(batch, date);

        List<Student> students = loadActiveStudentsEnrolledInBatch(tenantId, batchId);

        List<Attendance> existing = attendanceRepository
            .findAllByTenantIdAndBatchIdAndSubjectIdAndDate(tenantId, batchId, subjectId, date);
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
            .subjectId(subjectId)
            .subjectName(subject.getName())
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
        Subject subject = resolveAttendanceSubject(principal, batch, request.getSubjectId());
        validateAttendanceDate(batch, request.getDate());

        for (SaveAttendanceRequest.AttendanceEntry entry : request.getRecords()) {
            Student student = studentRepository.findByIdAndTenantId(entry.getStudentId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", entry.getStudentId()));
            boolean enrolled = batchEnrollmentService
                .activeStudentIdsInBatch(tenantId, batchId)
                .contains(entry.getStudentId());
            if (!enrolled) {
                throw new IllegalArgumentException(
                    student.getName() + " is not enrolled in this batch");
            }

            if ("UNMARKED".equalsIgnoreCase(entry.getStatus())) {
                attendanceRepository.findByTenantIdAndBatchIdAndSubjectIdAndStudentIdAndDate(
                        tenantId, batchId, request.getSubjectId(), entry.getStudentId(), request.getDate())
                    .ifPresent(attendanceRepository::delete);
                continue;
            }

            if (!List.of("PRESENT", "ABSENT", "LATE").contains(entry.getStatus())) {
                throw new IllegalArgumentException("Invalid attendance status: " + entry.getStatus());
            }

            Attendance attendance = attendanceRepository
                .findByTenantIdAndBatchIdAndSubjectIdAndStudentIdAndDate(
                    tenantId, batchId, request.getSubjectId(), entry.getStudentId(), request.getDate())
                .orElse(new Attendance());

            String previousStatus = attendance.getId() != null ? attendance.getStatus() : null;

            attendance.setBatchId(batchId);
            attendance.setSubjectId(request.getSubjectId());
            attendance.setStudentId(entry.getStudentId());
            attendance.setDate(request.getDate());
            attendance.setStatus(entry.getStatus());
            attendance.setMarkedBy(markedBy);
            attendanceRepository.save(attendance);

            if ("ABSENT".equals(entry.getStatus()) && !"ABSENT".equals(previousStatus)) {
                notificationService.notifyStudentAbsent(
                    student, batch, subject.getName(), request.getDate(), tenantId);
            }
        }

        return getBatchAttendance(principal, batchId, request.getSubjectId(), request.getDate());
    }

    private Subject resolveAttendanceSubject(UserPrincipal principal, Batch batch, Long subjectId) {
        Long tenantId = batchRepository.requireTenantId();
        Subject subject = subjectRepository.findByIdAndTenantId(subjectId, tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Subject", subjectId));
        if (!"ACTIVE".equals(subject.getStatus())) {
            throw new IllegalArgumentException("Subject is not active");
        }
        if (!subject.getCourseId().equals(batch.getCourseId())) {
            throw new IllegalArgumentException("Subject does not belong to this batch's course");
        }

        List<AttendanceSubjectResponse> allowed = listAttendanceSubjects(principal, batch.getId());
        boolean allowedSubject = allowed.stream().anyMatch(item -> item.getId().equals(subjectId));
        if (!allowedSubject) {
            throw new AccessDeniedException("You do not have access to mark attendance for this subject");
        }
        return subject;
    }

    private List<Student> loadActiveStudentsEnrolledInBatch(Long tenantId, Long batchId) {
        List<Long> studentIds = batchEnrollmentService.activeStudentIdsInBatch(tenantId, batchId);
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
