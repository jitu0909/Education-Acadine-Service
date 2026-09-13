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
 * Keeps {@code students.batch_id} (primary batch) and {@code batch_students} enrollments in sync.
 * Students may be actively enrolled in multiple batches at once.
 */
@Service
@RequiredArgsConstructor
public class BatchEnrollmentService {

    private final BatchRepository batchRepository;
    private final BatchStudentRepository batchStudentRepository;
    private final StudentRepository studentRepository;

    /**
     * Sets the student's primary batch. When clearing ({@code batchId == null}), all enrollments
     * are deactivated. When setting a batch, the student is enrolled without removing other batches.
     */
    @Transactional
    public void syncStudentBatch(Long tenantId, Long studentId, Long batchId) {
        Student student = studentRepository.findByIdAndTenantId(studentId, tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Student", studentId));

        if (batchId != null) {
            batchRepository.findByIdAndTenantId(batchId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Batch", batchId));
            if ("INACTIVE".equals(student.getStatus())) {
                throw new IllegalArgumentException(
                    "Cannot enroll inactive student. Reactivate the student first.");
            }
        }

        if (batchId == null) {
            batchStudentRepository.findAllByTenantIdAndStudentIdAndStatus(tenantId, studentId, "ACTIVE")
                .forEach(bs -> {
                    bs.setStatus("INACTIVE");
                    batchStudentRepository.save(bs);
                });
            student.setBatchId(null);
            studentRepository.save(student);
            return;
        }

        student.setBatchId(batchId);
        studentRepository.save(student);
        addStudentToBatch(tenantId, studentId, batchId);
    }

    @Transactional
    public void addStudentToBatch(Long tenantId, Long studentId, Long batchId) {
        Student student = studentRepository.findByIdAndTenantId(studentId, tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Student", studentId));
        if ("INACTIVE".equals(student.getStatus())) {
            throw new IllegalArgumentException(
                "Cannot enroll inactive student. Reactivate the student first.");
        }
        batchRepository.findByIdAndTenantId(batchId, tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Batch", batchId));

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

        if (student.getBatchId() == null) {
            student.setBatchId(batchId);
            studentRepository.save(student);
        }
    }

    @Transactional
    public void removeStudentFromBatch(Long tenantId, Long studentId, Long batchId) {
        batchStudentRepository.findByTenantIdAndBatchIdAndStudentId(tenantId, batchId, studentId)
            .ifPresent(bs -> {
                bs.setStatus("INACTIVE");
                batchStudentRepository.save(bs);
            });

        Student student = studentRepository.findByIdAndTenantId(studentId, tenantId).orElse(null);
        if (student == null) {
            return;
        }
        if (batchId.equals(student.getBatchId())) {
            Long replacement = batchStudentRepository
                .findAllByTenantIdAndStudentIdAndStatus(tenantId, studentId, "ACTIVE")
                .stream()
                .map(BatchStudent::getBatchId)
                .findFirst()
                .orElse(null);
            student.setBatchId(replacement);
            studentRepository.save(student);
        }
    }

    @Transactional
    public void enrollStudents(Long tenantId, Long batchId, List<Long> studentIds) {
        batchRepository.findByIdAndTenantId(batchId, tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Batch", batchId));

        List<Long> targetIds = studentIds != null ? studentIds : List.of();

        batchStudentRepository.findAllByTenantIdAndBatchId(tenantId, batchId).stream()
            .filter(bs -> "ACTIVE".equals(bs.getStatus()))
            .map(BatchStudent::getStudentId)
            .filter(id -> !targetIds.contains(id))
            .forEach(id -> removeStudentFromBatch(tenantId, id, batchId));

        for (Long studentId : targetIds) {
            addStudentToBatch(tenantId, studentId, batchId);
        }
    }

    /** Active enrollments where the student record is also ACTIVE. */
    public List<Long> activeStudentIdsInBatch(Long tenantId, Long batchId) {
        return batchStudentRepository.findAllByTenantIdAndBatchId(tenantId, batchId).stream()
            .filter(bs -> "ACTIVE".equals(bs.getStatus()))
            .map(BatchStudent::getStudentId)
            .distinct()
            .filter(studentId -> studentRepository.findByIdAndTenantId(studentId, tenantId)
                .map(student -> "ACTIVE".equals(student.getStatus()))
                .orElse(false))
            .toList();
    }

    public int countActiveStudentsInBatch(Long tenantId, Long batchId) {
        return activeStudentIdsInBatch(tenantId, batchId).size();
    }
}
