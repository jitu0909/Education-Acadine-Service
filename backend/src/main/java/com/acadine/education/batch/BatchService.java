package com.acadine.education.batch;

import com.acadine.education.batch.dto.AssignStudentsRequest;
import com.acadine.education.batch.dto.BatchResponse;
import com.acadine.education.batch.dto.CreateBatchRequest;
import com.acadine.education.batch.entity.Batch;
import com.acadine.education.batch.entity.BatchStudent;
import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.batch.repository.BatchStudentRepository;
import com.acadine.education.common.exception.ResourceNotFoundException;
import com.acadine.education.course.entity.Course;
import com.acadine.education.course.repository.CourseRepository;
import com.acadine.education.student.entity.Student;
import com.acadine.education.student.repository.StudentRepository;
import com.acadine.education.teacher.entity.Teacher;
import com.acadine.education.teacher.repository.TeacherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BatchService {

    private final BatchRepository batchRepository;
    private final BatchStudentRepository batchStudentRepository;
    private final CourseRepository courseRepository;
    private final TeacherRepository teacherRepository;
    private final StudentRepository studentRepository;

    public List<BatchResponse> list() {
        Long tenantId = batchRepository.requireTenantId();
        return batchRepository.findAllForCurrentTenant().stream()
            .filter(b -> "ACTIVE".equals(b.getStatus()))
            .map(b -> toResponse(b, tenantId))
            .toList();
    }

    public BatchResponse getById(Long id) {
        Batch batch = batchRepository.getByIdForCurrentTenant(id);
        return toResponse(batch, batch.getTenantId());
    }

    @Transactional
    public BatchResponse create(CreateBatchRequest request) {
        Long tenantId = batchRepository.requireTenantId();
        courseRepository.findByIdAndTenantId(request.getCourseId(), tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Course", request.getCourseId()));

        if (request.getTeacherId() != null) {
            teacherRepository.findByIdAndTenantId(request.getTeacherId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Teacher", request.getTeacherId()));
        }

        Batch batch = new Batch();
        batch.setCourseId(request.getCourseId());
        batch.setTeacherId(request.getTeacherId());
        batch.setName(request.getName());
        batch.setStartDate(request.getStartDate());
        batch.setEndDate(request.getEndDate());
        batch.setStatus("ACTIVE");
        return toResponse(batchRepository.save(batch), tenantId);
    }

    @Transactional
    public BatchResponse update(Long id, CreateBatchRequest request) {
        Long tenantId = batchRepository.requireTenantId();
        Batch batch = batchRepository.getByIdForCurrentTenant(id);
        batch.setCourseId(request.getCourseId());
        batch.setTeacherId(request.getTeacherId());
        batch.setName(request.getName());
        batch.setStartDate(request.getStartDate());
        batch.setEndDate(request.getEndDate());
        return toResponse(batchRepository.save(batch), tenantId);
    }

    @Transactional
    public void delete(Long id) {
        Batch batch = batchRepository.getByIdForCurrentTenant(id);
        batch.setStatus("INACTIVE");
        batchRepository.save(batch);
    }

    @Transactional
    public BatchResponse assignStudents(Long batchId, AssignStudentsRequest request) {
        Long tenantId = batchRepository.requireTenantId();
        Batch batch = batchRepository.getByIdForCurrentTenant(batchId);

        if (request.getStudentIds() == null) {
            return toResponse(batch, tenantId);
        }

        for (Long studentId : request.getStudentIds()) {
            Student student = studentRepository.getByIdForCurrentTenant(studentId);
            if (!batchStudentRepository.existsByTenantIdAndBatchIdAndStudentId(
                    tenantId, batchId, studentId)) {
                BatchStudent bs = new BatchStudent();
                bs.setTenantId(tenantId);
                bs.setBatchId(batchId);
                bs.setStudentId(studentId);
                bs.setEnrolledAt(Instant.now());
                bs.setStatus("ACTIVE");
                batchStudentRepository.save(bs);
            }
            student.setBatchId(batchId);
            studentRepository.save(student);
        }

        return toResponse(batch, tenantId);
    }

    private BatchResponse toResponse(Batch batch, Long tenantId) {
        String courseName = courseRepository.findByIdAndTenantId(batch.getCourseId(), tenantId)
            .map(Course::getName).orElse(null);
        String teacherName = null;
        if (batch.getTeacherId() != null) {
            teacherName = teacherRepository.findByIdAndTenantId(batch.getTeacherId(), tenantId)
                .map(Teacher::getName).orElse(null);
        }
        int studentCount = batchStudentRepository
            .findAllByTenantIdAndBatchId(tenantId, batch.getId()).size();

        return BatchResponse.builder()
            .id(batch.getId())
            .courseId(batch.getCourseId())
            .courseName(courseName)
            .teacherId(batch.getTeacherId())
            .teacherName(teacherName)
            .name(batch.getName())
            .startDate(batch.getStartDate())
            .endDate(batch.getEndDate())
            .status(batch.getStatus())
            .studentCount(studentCount)
            .createdAt(batch.getCreatedAt())
            .build();
    }
}
