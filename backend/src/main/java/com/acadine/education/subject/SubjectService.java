package com.acadine.education.subject;

import com.acadine.education.common.exception.ResourceNotFoundException;
import com.acadine.education.course.repository.CourseRepository;
import com.acadine.education.subject.dto.CreateSubjectRequest;
import com.acadine.education.subject.dto.SubjectResponse;
import com.acadine.education.subject.entity.Subject;
import com.acadine.education.subject.repository.SubjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SubjectService {

    private final SubjectRepository subjectRepository;
    private final CourseRepository courseRepository;

    public List<SubjectResponse> listByCourse(Long courseId) {
        Long tenantId = subjectRepository.requireTenantId();
        courseRepository.findByIdAndTenantId(courseId, tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));
        return subjectRepository.findAllByTenantIdAndCourseId(tenantId, courseId).stream()
            .filter(s -> "ACTIVE".equals(s.getStatus()))
            .map(this::toResponse)
            .toList();
    }

    @Transactional
    public SubjectResponse create(Long courseId, CreateSubjectRequest request) {
        Long tenantId = subjectRepository.requireTenantId();
        courseRepository.findByIdAndTenantId(courseId, tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        Subject subject = new Subject();
        subject.setCourseId(courseId);
        subject.setName(request.getName());
        subject.setDescription(request.getDescription());
        subject.setStatus("ACTIVE");
        return toResponse(subjectRepository.save(subject));
    }

    @Transactional
    public SubjectResponse update(Long id, CreateSubjectRequest request) {
        Subject subject = subjectRepository.getByIdForCurrentTenant(id);
        subject.setName(request.getName());
        subject.setDescription(request.getDescription());
        return toResponse(subjectRepository.save(subject));
    }

    @Transactional
    public void delete(Long id) {
        Subject subject = subjectRepository.getByIdForCurrentTenant(id);
        subject.setStatus("INACTIVE");
        subjectRepository.save(subject);
    }

    private SubjectResponse toResponse(Subject subject) {
        return SubjectResponse.builder()
            .id(subject.getId())
            .courseId(subject.getCourseId())
            .name(subject.getName())
            .description(subject.getDescription())
            .status(subject.getStatus())
            .createdAt(subject.getCreatedAt())
            .build();
    }
}
