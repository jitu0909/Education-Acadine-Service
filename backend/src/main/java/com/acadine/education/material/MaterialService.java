package com.acadine.education.material;

import com.acadine.education.batch.entity.Batch;
import com.acadine.education.batch.entity.BatchStudent;
import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.batch.repository.BatchStudentRepository;
import com.acadine.education.common.exception.ResourceNotFoundException;
import com.acadine.education.common.security.UserPrincipal;
import com.acadine.education.course.entity.Course;
import com.acadine.education.course.repository.CourseRepository;
import com.acadine.education.material.dto.CreateMaterialRequest;
import com.acadine.education.material.dto.MaterialResponse;
import com.acadine.education.material.entity.StudyMaterial;
import com.acadine.education.material.repository.StudyMaterialRepository;
import com.acadine.education.subject.entity.Subject;
import com.acadine.education.subject.repository.SubjectRepository;
import com.acadine.education.user.entity.UserRole;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class MaterialService {

    private final StudyMaterialRepository materialRepository;
    private final CourseRepository courseRepository;
    private final SubjectRepository subjectRepository;
    private final BatchRepository batchRepository;
    private final BatchStudentRepository batchStudentRepository;

    public List<MaterialResponse> list(UserPrincipal principal, Long courseId, Long batchId) {
        Long tenantId = materialRepository.requireTenantId();
        List<StudyMaterial> materials = materialRepository.findAllByTenantIdOrderByCreatedAtDesc(tenantId);

        if (courseId != null) {
            materials = materials.stream()
                .filter(m -> courseId.equals(m.getCourseId()))
                .toList();
        }
        if (batchId != null) {
            materials = materials.stream()
                .filter(m -> m.getBatchId() == null || batchId.equals(m.getBatchId()))
                .toList();
        }
        if (principal.getRole() == UserRole.STUDENT) {
            Set<Long> studentBatchIds = resolveStudentBatchIds(tenantId, principal);
            materials = materials.stream()
                .filter(m -> m.getBatchId() == null || studentBatchIds.contains(m.getBatchId()))
                .toList();
        }

        return materials.stream().map(m -> toResponse(m, tenantId)).toList();
    }

    @Transactional
    public MaterialResponse create(CreateMaterialRequest request, Long userId) {
        Long tenantId = materialRepository.requireTenantId();
        validateRefs(request, tenantId);

        StudyMaterial material = new StudyMaterial();
        material.setTitle(request.getTitle());
        material.setDescription(request.getDescription());
        material.setCourseId(request.getCourseId());
        material.setSubjectId(request.getSubjectId());
        material.setBatchId(request.getBatchId());
        material.setFileUrl(request.getFileUrl());
        material.setUploadedBy(userId);
        return toResponse(materialRepository.save(material), tenantId);
    }

    @Transactional
    public MaterialResponse update(Long id, CreateMaterialRequest request) {
        Long tenantId = materialRepository.requireTenantId();
        StudyMaterial material = materialRepository.getByIdForCurrentTenant(id);
        validateRefs(request, tenantId);
        material.setTitle(request.getTitle());
        material.setDescription(request.getDescription());
        material.setCourseId(request.getCourseId());
        material.setSubjectId(request.getSubjectId());
        material.setBatchId(request.getBatchId());
        if (request.getFileUrl() != null && !request.getFileUrl().isBlank()) {
            material.setFileUrl(request.getFileUrl());
        }
        return toResponse(materialRepository.save(material), tenantId);
    }

    @Transactional
    public void delete(Long id) {
        materialRepository.delete(materialRepository.getByIdForCurrentTenant(id));
    }

    private Set<Long> resolveStudentBatchIds(Long tenantId, UserPrincipal principal) {
        Set<Long> batchIds = new HashSet<>();
        if (principal.getBatchId() != null) {
            batchIds.add(principal.getBatchId());
        }
        if (principal.getStudentId() != null) {
            batchStudentRepository.findAllByTenantIdAndStudentIdAndStatus(
                    tenantId, principal.getStudentId(), "ACTIVE")
                .stream()
                .map(BatchStudent::getBatchId)
                .forEach(batchIds::add);
        }
        return batchIds;
    }

    private void validateRefs(CreateMaterialRequest request, Long tenantId) {
        if (request.getCourseId() != null) {
            courseRepository.findByIdAndTenantId(request.getCourseId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", request.getCourseId()));
        }
        if (request.getSubjectId() != null) {
            subjectRepository.findByIdAndTenantId(request.getSubjectId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Subject", request.getSubjectId()));
        }
        if (request.getBatchId() != null) {
            batchRepository.findByIdAndTenantId(request.getBatchId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Batch", request.getBatchId()));
        }
    }

    private MaterialResponse toResponse(StudyMaterial material, Long tenantId) {
        String courseName = null;
        String subjectName = null;
        String batchName = null;

        if (material.getCourseId() != null) {
            courseName = courseRepository.findByIdAndTenantId(material.getCourseId(), tenantId)
                .map(Course::getName).orElse(null);
        }
        if (material.getSubjectId() != null) {
            subjectName = subjectRepository.findByIdAndTenantId(material.getSubjectId(), tenantId)
                .map(Subject::getName).orElse(null);
        }
        if (material.getBatchId() != null) {
            batchName = batchRepository.findByIdAndTenantId(material.getBatchId(), tenantId)
                .map(Batch::getName).orElse(null);
        }

        return MaterialResponse.builder()
            .id(material.getId())
            .title(material.getTitle())
            .description(material.getDescription())
            .courseId(material.getCourseId())
            .courseName(courseName)
            .subjectId(material.getSubjectId())
            .subjectName(subjectName)
            .batchId(material.getBatchId())
            .batchName(batchName)
            .fileUrl(material.getFileUrl())
            .createdAt(material.getCreatedAt())
            .build();
    }
}
