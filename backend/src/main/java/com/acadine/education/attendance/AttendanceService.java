package com.acadine.education.attendance;

import com.acadine.education.attendance.dto.AttendanceRecordResponse;
import com.acadine.education.attendance.dto.BatchAttendanceResponse;
import com.acadine.education.attendance.dto.SaveAttendanceRequest;
import com.acadine.education.attendance.entity.Attendance;
import com.acadine.education.attendance.repository.AttendanceRepository;
import com.acadine.education.batch.entity.Batch;
import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.common.exception.ResourceNotFoundException;
import com.acadine.education.student.entity.Student;
import com.acadine.education.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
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
    private final StudentRepository studentRepository;

    public BatchAttendanceResponse getBatchAttendance(Long batchId, LocalDate date) {
        Long tenantId = attendanceRepository.requireTenantId();
        Batch batch = batchRepository.findByIdAndTenantId(batchId, tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Batch", batchId));

        List<Student> students = studentRepository
            .findAllByTenantIdAndBatchIdAndStatus(tenantId, batchId, "ACTIVE");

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

        return BatchAttendanceResponse.builder()
            .batchId(batchId)
            .batchName(batch.getName())
            .date(date)
            .records(records)
            .presentCount(present)
            .absentCount(absent)
            .build();
    }

    @Transactional
    public BatchAttendanceResponse saveBatchAttendance(
            Long batchId, SaveAttendanceRequest request, Long markedBy) {
        Long tenantId = attendanceRepository.requireTenantId();
        batchRepository.findByIdAndTenantId(batchId, tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Batch", batchId));

        for (SaveAttendanceRequest.AttendanceEntry entry : request.getRecords()) {
            studentRepository.findByIdAndTenantId(entry.getStudentId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", entry.getStudentId()));

            Attendance attendance = attendanceRepository
                .findByTenantIdAndBatchIdAndStudentIdAndDate(
                    tenantId, batchId, entry.getStudentId(), request.getDate())
                .orElse(new Attendance());

            attendance.setBatchId(batchId);
            attendance.setStudentId(entry.getStudentId());
            attendance.setDate(request.getDate());
            attendance.setStatus(entry.getStatus());
            attendance.setMarkedBy(markedBy);
            if (attendance.getTenantId() == null) {
                attendance.setTenantId(tenantId);
            }
            attendanceRepository.save(attendance);
        }

        return getBatchAttendance(batchId, request.getDate());
    }
}
