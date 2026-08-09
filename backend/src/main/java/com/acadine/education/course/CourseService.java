package com.acadine.education.course;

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
        Course course = courseRepository.getByIdForCurrentTenant(id);
        course.setStatus("INACTIVE");
        courseRepository.save(course);
    }

    private CourseResponse toResponse(Course course, Long tenantId) {
        int subjectCount = subjectRepository
            .findAllByTenantIdAndCourseId(tenantId, course.getId()).size();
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
