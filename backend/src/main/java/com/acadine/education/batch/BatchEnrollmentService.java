package com.acadine.education.batch;

import com.acadine.education.batch.entity.BatchStudent;
import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.batch.repository.BatchStudentRepository;
import com.acadine.education.common.exception.ResourceNotFoundException;
import com.acadine.education.student.entity.Student;
import com.acadine.education.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

/**
 * Keeps {@code students.batch_id} and {@code batch_students} in sync.
 */
@Service
@RequiredArgsConstructor
public class BatchEnrollmentService {

    private final BatchRepository batchRepository;
    private final BatchStudentRepository batchStudentRepository;
    private final StudentRepository studentRepository;

    @Transactional
    public void syncStudentBatch(Long tenantId, Long studentId, Long batchId) {
        Student student = studentRepository.findByIdAndTenantId(studentId, tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Student", studentId));

        if (batchId != null) {
            batchRepository.findByIdAndTenantId(batchId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Batch", batchId));
        }

        Long previousBatchId = student.getBatchId();
        if (previousBatchId != null && !previousBatchId.equals(batchId)) {
            batchStudentRepository.findByTenantIdAndBatchIdAndStudentId(
                    tenantId, previousBatchId, studentId)
                .ifPresent(bs -> {
                    bs.setStatus("INACTIVE");
                    batchStudentRepository.save(bs);
                });
        }

        student.setBatchId(batchId);
        studentRepository.save(student);

        if (batchId == null) {
            return;
        }

        BatchStudent enrollment = batchStudentRepository
            .findByTenantIdAndBatchIdAndStudentId(tenantId, batchId, studentId)
            .orElseGet(BatchStudent::new);

        enrollment.setBatchId(batchId);
        enrollment.setStudentId(studentId);
        enrollment.setStatus("ACTIVE");
        if (enrollment.getEnrolledAt() == null) {
            enrollment.setEnrolledAt(Instant.now());
        }
        batchStudentRepository.save(enrollment);
    }

    @Transactional
    public void enrollStudents(Long tenantId, Long batchId, List<Long> studentIds) {
        batchRepository.findByIdAndTenantId(batchId, tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Batch", batchId));

        List<Long> targetIds = studentIds != null ? studentIds : List.of();
        studentRepository.findAllByTenantIdAndBatchIdAndStatus(tenantId, batchId, "ACTIVE")
            .stream()
            .map(Student::getId)
            .filter(id -> !targetIds.contains(id))
            .forEach(id -> syncStudentBatch(tenantId, id, null));

        for (Long studentId : targetIds) {
            syncStudentBatch(tenantId, studentId, batchId);
        }
    }
}
