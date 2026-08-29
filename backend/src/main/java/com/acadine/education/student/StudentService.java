package com.acadine.education.student;

import com.acadine.education.attendance.entity.Attendance;
import com.acadine.education.attendance.repository.AttendanceRepository;
import com.acadine.education.batch.BatchEnrollmentService;
import com.acadine.education.batch.entity.Batch;
import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.common.dto.PageResponse;
import com.acadine.education.common.exception.ConflictException;
import com.acadine.education.common.exception.ResourceNotFoundException;
import com.acadine.education.common.security.BatchAccessService;
import com.acadine.education.common.security.ParentAccessService;
import com.acadine.education.common.security.UserPrincipal;
import com.acadine.education.student.dto.CreateStudentRequest;
import com.acadine.education.student.dto.StudentAttendanceHistoryResponse;
import com.acadine.education.student.dto.StudentResponse;
import com.acadine.education.student.entity.Student;
import com.acadine.education.student.repository.StudentRepository;
import com.acadine.education.user.entity.User;
import com.acadine.education.user.entity.UserRole;
import com.acadine.education.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepository;
    private final BatchRepository batchRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final BatchEnrollmentService batchEnrollmentService;
    private final BatchAccessService batchAccessService;
    private final ParentAccessService parentAccessService;
    private final AttendanceRepository attendanceRepository;

    public PageResponse<StudentResponse> list(
            UserPrincipal principal, int page, int size, Long batchId, String search) {
        Long tenantId = studentRepository.requireTenantId();
        PageRequest pageable = PageRequest.of(page, size, Sort.by("name").ascending());

        Page<Student> result;
        if (principal.getRole() == UserRole.TEACHER) {
            List<Long> teacherBatchIds = batchAccessService.teacherBatchIds(principal);
            if (teacherBatchIds.isEmpty()) {
                return emptyPage(page, size);
            }
            if (batchId != null) {
                batchAccessService.assertCanAccessBatch(principal, batchId);
            }
            if (search != null && !search.isBlank()) {
                result = studentRepository.searchByTenantIdAndBatchIdIn(
                    tenantId, batchId != null ? List.of(batchId) : teacherBatchIds, search.trim(), pageable);
            } else if (batchId != null) {
                result = studentRepository.findAllByTenantIdAndBatchId(tenantId, batchId, pageable);
            } else {
                result = studentRepository.findAllByTenantIdAndBatchIdIn(tenantId, teacherBatchIds, pageable);
            }
        } else if (search != null && !search.isBlank()) {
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

    public StudentResponse getById(UserPrincipal principal, Long id) {
        Student student = studentRepository.getByIdForCurrentTenant(id);
        assertCanAccessStudent(principal, student);
        return toResponse(student);
    }

    public StudentResponse getMyProfile(UserPrincipal principal) {
        if (principal.getStudentId() == null) {
            throw new ResourceNotFoundException("Student profile not linked to this account");
        }
        return toResponse(studentRepository.getByIdForCurrentTenant(principal.getStudentId()));
    }

    public StudentAttendanceHistoryResponse getMyAttendance(
            UserPrincipal principal, LocalDate from, LocalDate to) {
        if (principal.getStudentId() == null) {
            throw new ResourceNotFoundException("Student profile not linked to this account");
        }
        return getStudentAttendance(principal, principal.getStudentId(), from, to);
    }

    public StudentAttendanceHistoryResponse getStudentAttendance(
            UserPrincipal principal, Long studentId, LocalDate from, LocalDate to) {
        if (principal.getRole() == UserRole.STUDENT) {
            if (principal.getStudentId() == null || !principal.getStudentId().equals(studentId)) {
                throw new AccessDeniedException("Access denied");
            }
        } else if (principal.getRole() == UserRole.PARENT) {
            parentAccessService.assertCanAccessStudent(principal, studentId);
        } else if (principal.getRole() == UserRole.TEACHER) {
            Student student = studentRepository.getByIdForCurrentTenant(studentId);
            assertCanAccessStudent(principal, student);
        } else if (principal.getRole() != UserRole.INSTITUTE_ADMIN) {
            throw new AccessDeniedException("Access denied");
        }

        Long tenantId = studentRepository.requireTenantId();
        Student student = studentRepository.getByIdForCurrentTenant(studentId);

        LocalDate rangeFrom = from != null ? from : LocalDate.now().minusDays(30);
        LocalDate rangeTo = to != null ? to : LocalDate.now();

        List<Attendance> attendance = attendanceRepository
            .findAllByTenantIdAndStudentIdAndDateBetweenOrderByDateDesc(
                tenantId, student.getId(), rangeFrom, rangeTo);

        String batchName = null;
        if (student.getBatchId() != null) {
            batchName = batchRepository.findByIdAndTenantId(student.getBatchId(), tenantId)
                .map(Batch::getName)
                .orElse(null);
        }

        List<StudentAttendanceHistoryResponse.StudentAttendanceEntry> records = attendance.stream()
            .map(a -> StudentAttendanceHistoryResponse.StudentAttendanceEntry.builder()
                .date(a.getDate().toString())
                .status(a.getStatus())
                .build())
            .toList();

        long presentCount = records.stream()
            .filter(r -> "PRESENT".equals(r.getStatus()) || "LATE".equals(r.getStatus()))
            .count();
        long absentCount = records.stream().filter(r -> "ABSENT".equals(r.getStatus())).count();
        long lateCount = records.stream().filter(r -> "LATE".equals(r.getStatus())).count();

        return StudentAttendanceHistoryResponse.builder()
            .batchId(student.getBatchId())
            .batchName(batchName)
            .records(records)
            .presentCount(presentCount)
            .absentCount(absentCount)
            .lateCount(lateCount)
            .build();
    }

    @Transactional
    public StudentResponse create(CreateStudentRequest request) {
        Long tenantId = studentRepository.requireTenantId();

        Student student = new Student();
        student.setName(request.getName());
        student.setMobile(request.getMobile());
        student.setParentMobile(request.getParentMobile());
        student.setParentEmail(normalizeEmail(request.getParentEmail()));
        student.setAdmissionDate(request.getAdmissionDate());
        student.setStatus("ACTIVE");

        if (request.isCreateLogin()) {
            if (request.getEmail() == null || request.getEmail().isBlank()) {
                throw new ConflictException("Email is required when creating student login");
            }
            if (userRepository.existsByEmailAndTenantId(request.getEmail(), tenantId)) {
                throw new ConflictException("Email already exists: " + request.getEmail());
            }
            String password = request.getPassword() != null ? request.getPassword() : "student123";
            if (password.length() < 6) {
                throw new ConflictException("Password must be at least 6 characters");
            }
            User user = new User();
            user.setTenantId(tenantId);
            user.setEmail(request.getEmail());
            user.setPasswordHash(passwordEncoder.encode(password));
            user.setFirstName(request.getName());
            user.setRole(UserRole.STUDENT);
            user.setStatus("ACTIVE");
            user = userRepository.save(user);
            student.setUserId(user.getId());
        }

        student = studentRepository.save(student);

        if (request.getBatchId() != null) {
            batchEnrollmentService.syncStudentBatch(tenantId, student.getId(), request.getBatchId());
            student = studentRepository.getByIdForCurrentTenant(student.getId());
        }

        return toResponse(student);
    }

    @Transactional
    public StudentResponse update(Long id, CreateStudentRequest request) {
        Long tenantId = studentRepository.requireTenantId();
        Student student = studentRepository.getByIdForCurrentTenant(id);
        student.setName(request.getName());
        student.setMobile(request.getMobile());
        student.setParentMobile(request.getParentMobile());
        student.setParentEmail(normalizeEmail(request.getParentEmail()));
        student.setAdmissionDate(request.getAdmissionDate());
        studentRepository.save(student);

        if (request.getBatchId() != null || student.getBatchId() != null) {
            batchEnrollmentService.syncStudentBatch(tenantId, id, request.getBatchId());
            student = studentRepository.getByIdForCurrentTenant(id);
        }

        return toResponse(student);
    }

    @Transactional
    public void delete(Long id) {
        Student student = studentRepository.getByIdForCurrentTenant(id);
        student.setStatus("INACTIVE");
        studentRepository.save(student);
    }

    private void assertCanAccessStudent(UserPrincipal principal, Student student) {
        if (principal.getRole() == UserRole.TEACHER) {
            if (student.getBatchId() == null) {
                throw new AccessDeniedException("You do not have access to this student");
            }
            batchAccessService.assertCanAccessBatch(principal, student.getBatchId());
        }
    }

    private PageResponse<StudentResponse> emptyPage(int page, int size) {
        return PageResponse.<StudentResponse>builder()
            .content(List.of())
            .page(page)
            .size(size)
            .totalElements(0)
            .totalPages(0)
            .build();
    }

    private StudentResponse toResponse(Student student) {
        String batchName = null;
        String loginEmail = null;
        if (student.getBatchId() != null) {
            batchName = batchRepository.findByIdAndTenantId(student.getBatchId(), student.getTenantId())
                .map(Batch::getName)
                .orElse(null);
        }
        if (student.getUserId() != null) {
            loginEmail = userRepository.findById(student.getUserId())
                .map(User::getEmail)
                .orElse(null);
        }
        return StudentResponse.builder()
            .id(student.getId())
            .name(student.getName())
            .mobile(student.getMobile())
            .parentMobile(student.getParentMobile())
            .parentEmail(student.getParentEmail())
            .batchId(student.getBatchId())
            .batchName(batchName)
            .admissionDate(student.getAdmissionDate())
            .status(student.getStatus())
            .loginEmail(loginEmail)
            .hasLogin(student.getUserId() != null)
            .createdAt(student.getCreatedAt())
            .build();
    }

    private String normalizeEmail(String email) {
        if (email == null || email.isBlank()) {
            return null;
        }
        return email.trim().toLowerCase();
    }
}
