package com.acadine.education.course;

import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.batch.repository.BatchSubjectTeacherRepository;
import com.acadine.education.course.dto.CourseResponse;
import com.acadine.education.course.dto.CreateCourseRequest;
import com.acadine.education.course.entity.Course;
import com.acadine.education.course.repository.CourseRepository;
import com.acadine.education.subject.repository.SubjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;
    private final SubjectRepository subjectRepository;
    private final BatchRepository batchRepository;
    private final BatchSubjectTeacherRepository batchSubjectTeacherRepository;

    public List<CourseResponse> list() {
        Long tenantId = courseRepository.requireTenantId();
        return courseRepository.findAllForCurrentTenant().stream()
            .filter(c -> "ACTIVE".equals(c.getStatus()))
            .map(c -> toResponse(c, tenantId))
            .toList();
    }

    public CourseResponse getById(Long id) {
        Course course = courseRepository.getByIdForCurrentTenant(id);
        return toResponse(course, course.getTenantId());
    }

    @Transactional
    public CourseResponse create(CreateCourseRequest request) {
        Course course = new Course();
        course.setName(request.getName());
        course.setDescription(request.getDescription());
        course.setStatus("ACTIVE");
        return toResponse(courseRepository.save(course), course.getTenantId());
    }

    @Transactional
    public CourseResponse update(Long id, CreateCourseRequest request) {
        Course course = courseRepository.getByIdForCurrentTenant(id);
        course.setName(request.getName());
        course.setDescription(request.getDescription());
        return toResponse(courseRepository.save(course), course.getTenantId());
    }

    @Transactional
    public void delete(Long id) {
        Long tenantId = courseRepository.requireTenantId();
        Course course = courseRepository.getByIdForCurrentTenant(id);
        if ("INACTIVE".equals(course.getStatus())) {
            throw new IllegalArgumentException("Course is already deactivated");
        }

        subjectRepository.findAllByTenantIdAndCourseId(tenantId, id).stream()
            .filter(subject -> "ACTIVE".equals(subject.getStatus()))
            .forEach(subject -> {
                subject.setStatus("INACTIVE");
                subjectRepository.save(subject);
            });

        batchRepository.findAllByTenantIdAndCourseId(tenantId, id).stream()
            .filter(batch -> "ACTIVE".equals(batch.getStatus()))
            .forEach(batch -> {
                batch.setStatus("INACTIVE");
                batchRepository.save(batch);
                batchSubjectTeacherRepository.findAllByTenantIdAndBatchId(tenantId, batch.getId()).stream()
                    .filter(row -> "ACTIVE".equals(row.getStatus()))
                    .forEach(row -> {
                        row.setStatus("INACTIVE");
                        batchSubjectTeacherRepository.save(row);
                    });
            });

        course.setStatus("INACTIVE");
        courseRepository.save(course);
    }

    private CourseResponse toResponse(Course course, Long tenantId) {
        int subjectCount = (int) subjectRepository
            .findAllByTenantIdAndCourseId(tenantId, course.getId()).stream()
            .filter(subject -> "ACTIVE".equals(subject.getStatus()))
            .count();
        return CourseResponse.builder()
            .id(course.getId())
            .name(course.getName())
            .description(course.getDescription())
            .status(course.getStatus())
            .subjectCount(subjectCount)
            .createdAt(course.getCreatedAt())
            .build();
    }
}
