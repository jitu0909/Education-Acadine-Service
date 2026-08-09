package com.acadine.education.student;

import com.acadine.education.batch.entity.Batch;
import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.common.dto.PageResponse;
import com.acadine.education.student.dto.CreateStudentRequest;
import com.acadine.education.student.dto.StudentResponse;
import com.acadine.education.student.entity.Student;
import com.acadine.education.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepository;
    private final BatchRepository batchRepository;

    public PageResponse<StudentResponse> list(int page, int size, Long batchId, String search) {
        Long tenantId = studentRepository.requireTenantId();
        PageRequest pageable = PageRequest.of(page, size, Sort.by("name").ascending());

        Page<Student> result;
        if (search != null && !search.isBlank()) {
            result = studentRepository.searchByTenantId(tenantId, search.trim(), pageable);
        } else if (batchId != null) {
            result = studentRepository.findAllByTenantIdAndBatchId(tenantId, batchId, pageable);
        } else {
            result = studentRepository.findAllByTenantId(tenantId, pageable);
        }

        return PageResponse.<StudentResponse>builder()
            .content(result.getContent().stream().map(this::toResponse).toList())
            .page(result.getNumber())
            .size(result.getSize())
            .totalElements(result.getTotalElements())
            .totalPages(result.getTotalPages())
            .build();
    }

    public StudentResponse getById(Long id) {
        return toResponse(studentRepository.getByIdForCurrentTenant(id));
    }

    @Transactional
    public StudentResponse create(CreateStudentRequest request) {
        Student student = new Student();
        student.setName(request.getName());
        student.setMobile(request.getMobile());
        student.setParentMobile(request.getParentMobile());
        student.setBatchId(request.getBatchId());
        student.setAdmissionDate(request.getAdmissionDate());
        student.setStatus("ACTIVE");
        return toResponse(studentRepository.save(student));
    }

    @Transactional
    public StudentResponse update(Long id, CreateStudentRequest request) {
        Student student = studentRepository.getByIdForCurrentTenant(id);
        student.setName(request.getName());
        student.setMobile(request.getMobile());
        student.setParentMobile(request.getParentMobile());
        student.setBatchId(request.getBatchId());
        student.setAdmissionDate(request.getAdmissionDate());
        return toResponse(studentRepository.save(student));
    }

    @Transactional
    public void delete(Long id) {
        Student student = studentRepository.getByIdForCurrentTenant(id);
        student.setStatus("INACTIVE");
        studentRepository.save(student);
    }

    private StudentResponse toResponse(Student student) {
        String batchName = null;
        if (student.getBatchId() != null) {
            batchName = batchRepository.findByIdAndTenantId(student.getBatchId(), student.getTenantId())
                .map(Batch::getName)
                .orElse(null);
        }
        return StudentResponse.builder()
            .id(student.getId())
            .name(student.getName())
            .mobile(student.getMobile())
            .parentMobile(student.getParentMobile())
            .batchId(student.getBatchId())
            .batchName(batchName)
            .admissionDate(student.getAdmissionDate())
            .status(student.getStatus())
            .createdAt(student.getCreatedAt())
            .build();
    }
}
