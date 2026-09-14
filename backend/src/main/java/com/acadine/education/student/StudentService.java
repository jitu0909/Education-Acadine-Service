package com.acadine.education.student;

import com.acadine.education.assignment.repository.AssignmentSubmissionRepository;
import com.acadine.education.assessment.repository.ExamResultRepository;
import com.acadine.education.attendance.entity.Attendance;
import com.acadine.education.attendance.repository.AttendanceRepository;
import com.acadine.education.batch.BatchEnrollmentService;
import com.acadine.education.batch.entity.Batch;
import com.acadine.education.batch.entity.BatchStudent;
import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.batch.repository.BatchStudentRepository;
import com.acadine.education.common.dto.PageResponse;
import com.acadine.education.common.exception.ConflictException;
import com.acadine.education.common.exception.ResourceNotFoundException;
import com.acadine.education.common.security.BatchAccessService;
import com.acadine.education.common.security.ParentAccessService;
import com.acadine.education.common.security.UserPrincipal;
import com.acadine.education.imports.SpreadsheetExporter;
import com.acadine.education.course.entity.Course;
import com.acadine.education.course.repository.CourseRepository;
import com.acadine.education.fee.entity.Fee;
import com.acadine.education.fee.repository.FeeRepository;
import com.acadine.education.fee.repository.RecurringFeePlanRepository;
import com.acadine.education.payment.repository.PaymentRepository;
import com.acadine.education.student.dto.CreateStudentRequest;
import com.acadine.education.student.dto.StudentAttendanceHistoryResponse;
import com.acadine.education.student.dto.StudentResponse;
import com.acadine.education.student.dto.UpdateMyStudentProfileRequest;
import com.acadine.education.student.entity.Student;
import com.acadine.education.subject.repository.SubjectRepository;
import com.acadine.education.student.repository.StudentRepository;
import com.acadine.education.parent.entity.ParentStudentLink;
import com.acadine.education.parent.repository.ParentStudentLinkRepository;
import com.acadine.education.user.entity.User;
import com.acadine.education.user.entity.UserRole;
import com.acadine.education.user.repository.RefreshTokenRepository;
import com.acadine.education.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Locale;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepository;
    private final BatchRepository batchRepository;
    private final BatchStudentRepository batchStudentRepository;
    private final CourseRepository courseRepository;
    private final SubjectRepository subjectRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final BatchEnrollmentService batchEnrollmentService;
    private final BatchAccessService batchAccessService;
    private final ParentAccessService parentAccessService;
    private final AttendanceRepository attendanceRepository;
    private final ParentStudentLinkRepository parentStudentLinkRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final AssignmentSubmissionRepository assignmentSubmissionRepository;
    private final ExamResultRepository examResultRepository;
    private final FeeRepository feeRepository;
    private final PaymentRepository paymentRepository;
    private final RecurringFeePlanRepository recurringFeePlanRepository;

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
                result = pageStudentsEnrolledInBatches(
                    tenantId, batchId != null ? List.of(batchId) : teacherBatchIds, search.trim(), pageable);
            } else if (batchId != null) {
                result = pageStudentsEnrolledInBatch(tenantId, batchId, pageable);
            } else {
                result = pageStudentsEnrolledInBatches(tenantId, teacherBatchIds, null, pageable);
            }
        } else if (search != null && !search.isBlank()) {
            result = searchStudentsForTenant(tenantId, search.trim(), pageable);
        } else if (batchId != null) {
            result = pageStudentsEnrolledInBatch(tenantId, batchId, pageable);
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

    public byte[] exportStudents(UserPrincipal principal, Long batchId, String search, String status)
            throws IOException {
        List<StudentResponse> rows = new ArrayList<>();
        int page = 0;
        while (true) {
            PageResponse<StudentResponse> batch = list(principal, page, 100, batchId, search);
            rows.addAll(filterByStatus(batch.getContent(), status));
            if (page + 1 >= batch.getTotalPages()) {
                break;
            }
            page++;
        }
        rows = sortStudentsByStatus(rows, status);
        return SpreadsheetExporter.exportStudents(rows);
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

    @Transactional
    public StudentResponse updateMyProfile(UserPrincipal principal, UpdateMyStudentProfileRequest request) {
        if (principal.getStudentId() == null) {
            throw new ResourceNotFoundException("Student profile not linked to this account");
        }
        Student student = studentRepository.getByIdForCurrentTenant(principal.getStudentId());
        String mobile = request.getMobile() != null ? request.getMobile().trim() : null;
        student.setMobile(mobile == null || mobile.isEmpty() ? null : mobile);
        return toResponse(studentRepository.save(student));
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

        Map<Long, String> batchNames = new LinkedHashMap<>();
        Map<Long, Long> batchCourseIds = new LinkedHashMap<>();
        Map<Long, String> courseNames = new LinkedHashMap<>();

        List<Long> enrolledBatchIds = batchStudentRepository
            .findAllByTenantIdAndStudentIdAndStatus(tenantId, student.getId(), "ACTIVE")
            .stream()
            .map(BatchStudent::getBatchId)
            .distinct()
            .collect(Collectors.toCollection(ArrayList::new));

        if (student.getBatchId() != null && !enrolledBatchIds.contains(student.getBatchId())) {
            enrolledBatchIds.add(0, student.getBatchId());
        }

        for (Long enrolledBatchId : enrolledBatchIds) {
            batchRepository.findByIdAndTenantId(enrolledBatchId, tenantId).ifPresent(batch -> {
                batchNames.put(enrolledBatchId, batch.getName());
                if (batch.getCourseId() != null) {
                    batchCourseIds.put(enrolledBatchId, batch.getCourseId());
                    courseRepository.findByIdAndTenantId(batch.getCourseId(), tenantId)
                        .map(Course::getName)
                        .ifPresent(name -> courseNames.put(batch.getCourseId(), name));
                }
            });
        }

        attendance.stream()
            .map(Attendance::getBatchId)
            .filter(id -> id != null && !batchNames.containsKey(id))
            .distinct()
            .forEach(batchId -> batchRepository.findByIdAndTenantId(batchId, tenantId).ifPresent(batch -> {
                batchNames.put(batchId, batch.getName());
                if (batch.getCourseId() != null) {
                    batchCourseIds.put(batchId, batch.getCourseId());
                    courseRepository.findByIdAndTenantId(batch.getCourseId(), tenantId)
                        .map(Course::getName)
                        .ifPresent(name -> courseNames.put(batch.getCourseId(), name));
                }
            }));

        Map<Long, List<Attendance>> byBatch = attendance.stream()
            .collect(Collectors.groupingBy(Attendance::getBatchId, LinkedHashMap::new, Collectors.toList()));

        Map<Long, String> subjectNames = new LinkedHashMap<>();
        attendance.stream()
            .map(Attendance::getSubjectId)
            .filter(Objects::nonNull)
            .distinct()
            .forEach(subjectId -> subjectRepository.findByIdAndTenantId(subjectId, tenantId)
                .ifPresent(subject -> subjectNames.put(subjectId, subject.getName())));

        List<StudentAttendanceHistoryResponse.BatchAttendanceSection> batchSections = new ArrayList<>();
        List<Long> sectionBatchIds = new ArrayList<>(enrolledBatchIds);
        byBatch.keySet().stream()
            .filter(id -> !sectionBatchIds.contains(id))
            .forEach(sectionBatchIds::add);

        for (Long sectionBatchId : sectionBatchIds) {
            List<Attendance> batchAttendance = byBatch.getOrDefault(sectionBatchId, List.of());
            List<StudentAttendanceHistoryResponse.StudentAttendanceEntry> batchRecords = batchAttendance.stream()
                .sorted(Comparator.comparing(Attendance::getDate).reversed())
                .map(a -> StudentAttendanceHistoryResponse.StudentAttendanceEntry.builder()
                    .date(a.getDate().toString())
                    .status(a.getStatus())
                    .batchId(a.getBatchId())
                    .batchName(batchNames.get(a.getBatchId()))
                    .subjectId(a.getSubjectId())
                    .subjectName(subjectNames.get(a.getSubjectId()))
                    .build())
                .toList();

            long present = batchRecords.stream().filter(r -> "PRESENT".equals(r.getStatus())).count();
            long absent = batchRecords.stream().filter(r -> "ABSENT".equals(r.getStatus())).count();
            long late = batchRecords.stream().filter(r -> "LATE".equals(r.getStatus())).count();
            Long courseId = batchCourseIds.get(sectionBatchId);

            batchSections.add(StudentAttendanceHistoryResponse.BatchAttendanceSection.builder()
                .batchId(sectionBatchId)
                .batchName(batchNames.get(sectionBatchId))
                .courseId(courseId)
                .courseName(courseId != null ? courseNames.get(courseId) : null)
                .records(batchRecords)
                .presentCount(present)
                .absentCount(absent)
                .lateCount(late)
                .build());
        }

        List<StudentAttendanceHistoryResponse.StudentAttendanceEntry> records = attendance.stream()
            .map(a -> StudentAttendanceHistoryResponse.StudentAttendanceEntry.builder()
                .date(a.getDate().toString())
                .status(a.getStatus())
                .batchId(a.getBatchId())
                .batchName(batchNames.get(a.getBatchId()))
                .subjectId(a.getSubjectId())
                .subjectName(subjectNames.get(a.getSubjectId()))
                .build())
            .toList();

        long presentCount = records.stream()
            .filter(r -> "PRESENT".equals(r.getStatus()))
            .count();
        long absentCount = records.stream().filter(r -> "ABSENT".equals(r.getStatus())).count();
        long lateCount = records.stream().filter(r -> "LATE".equals(r.getStatus())).count();

        String batchName = student.getBatchId() != null ? batchNames.get(student.getBatchId()) : null;

        return StudentAttendanceHistoryResponse.builder()
            .batchId(student.getBatchId())
            .batchName(batchName)
            .records(records)
            .presentCount(presentCount)
            .absentCount(absentCount)
            .lateCount(lateCount)
            .batches(batchSections)
            .build();
    }

    @Transactional
    public StudentResponse create(CreateStudentRequest request) {
        Long tenantId = studentRepository.requireTenantId();
        assertParentContact(request);

        Student student = new Student();
        student.setName(request.getName());
        student.setMobile(normalizeOptionalMobile(request.getMobile(), "Mobile"));
        student.setParentMobile(normalizeRequiredMobile(request.getParentMobile(), "Parent mobile"));
        student.setParentEmail(normalizeEmail(request.getParentEmail()));
        student.setAdmissionDate(request.getAdmissionDate());
        student.setStatus("ACTIVE");

        if (request.isCreateLogin()) {
            if (request.getEmail() == null || request.getEmail().isBlank()) {
                throw new ConflictException("Email is required when creating student login");
            }
            if (userRepository.existsByEmailIgnoreCaseAndTenantId(normalizeEmail(request.getEmail()), tenantId)) {
                throw new ConflictException("Email already exists: " + request.getEmail());
            }
            String password = request.getPassword() != null ? request.getPassword() : "student123";
            if (password.length() < 6) {
                throw new ConflictException("Password must be at least 6 characters");
            }
            User user = new User();
            user.setTenantId(tenantId);
            user.setEmail(normalizeEmail(request.getEmail()));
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
        assertParentContact(request);
        Student student = studentRepository.getByIdForCurrentTenant(id);
        student.setName(request.getName());
        student.setMobile(normalizeOptionalMobile(request.getMobile(), "Mobile"));
        student.setParentMobile(normalizeRequiredMobile(request.getParentMobile(), "Parent mobile"));
        student.setParentEmail(normalizeEmail(request.getParentEmail()));
        student.setAdmissionDate(request.getAdmissionDate());
        studentRepository.save(student);

        if (request.getBatchId() != null || student.getBatchId() != null) {
            batchEnrollmentService.syncStudentBatch(tenantId, id, request.getBatchId());
            student = studentRepository.getByIdForCurrentTenant(id);
        }

        syncStudentLogin(student, request, tenantId);

        return toResponse(student);
    }

    @Transactional
    public void deactivate(Long id) {
        Long tenantId = studentRepository.requireTenantId();
        Student student = studentRepository.getByIdForCurrentTenant(id);
        if ("INACTIVE".equals(student.getStatus())) {
            throw new IllegalArgumentException("Student is already deactivated");
        }
        batchEnrollmentService.syncStudentBatch(tenantId, id, null);
        student = studentRepository.getByIdForCurrentTenant(id);
        student.setStatus("INACTIVE");
        studentRepository.save(student);
        deactivateLinkedUser(student.getUserId());
        syncParentAccessForStudent(tenantId, id);
    }

    @Transactional
    public void activate(Long id) {
        Long tenantId = studentRepository.requireTenantId();
        Student student = studentRepository.getByIdForCurrentTenant(id);
        if ("ACTIVE".equals(student.getStatus())) {
            throw new IllegalArgumentException("Student is already active");
        }
        student.setStatus("ACTIVE");
        studentRepository.save(student);
        activateLinkedUser(student.getUserId());
        syncParentAccessForStudent(tenantId, id);
    }

    @Transactional
    public void permanentDelete(Long id) {
        Long tenantId = studentRepository.requireTenantId();
        Student student = studentRepository.getByIdForCurrentTenant(id);
        purgeStudentRecords(tenantId, id);
        parentStudentLinkRepository.findAllByTenantIdAndStudentId(tenantId, id)
            .forEach(link -> deactivateLinkedUser(link.getParentUserId()));
        parentStudentLinkRepository.deleteAll(
            parentStudentLinkRepository.findAllByTenantIdAndStudentId(tenantId, id));
        Long loginUserId = student.getUserId();
        studentRepository.delete(student);
        deleteLinkedUser(loginUserId);
    }

    private void purgeStudentRecords(Long tenantId, Long studentId) {
        assignmentSubmissionRepository.findAllByTenantIdAndStudentId(tenantId, studentId)
            .forEach(assignmentSubmissionRepository::delete);
        examResultRepository.findAllByTenantIdAndStudentIdOrderByCreatedAtDesc(tenantId, studentId)
            .forEach(examResultRepository::delete);
        for (Fee fee : feeRepository.findAllByTenantIdAndStudentIdOrderByCreatedAtDesc(tenantId, studentId)) {
            paymentRepository.findAllByTenantIdAndFeeIdOrderByPaidAtDesc(tenantId, fee.getId())
                .forEach(paymentRepository::delete);
            feeRepository.delete(fee);
        }
        recurringFeePlanRepository.findAllByTenantIdAndStudentId(tenantId, studentId)
            .forEach(recurringFeePlanRepository::delete);
        attendanceRepository.findAllByTenantIdAndStudentId(tenantId, studentId)
            .forEach(attendanceRepository::delete);
        batchStudentRepository.findAllByTenantIdAndStudentId(tenantId, studentId)
            .forEach(batchStudentRepository::delete);
        batchEnrollmentService.syncStudentBatch(tenantId, studentId, null);
    }

    /** @deprecated use {@link #deactivate(Long)} */
    @Transactional
    public void delete(Long id) {
        deactivate(id);
    }

    private void deactivateLinkedUser(Long userId) {
        if (userId == null) {
            return;
        }
        userRepository.findById(userId).ifPresent(user -> {
            user.setStatus("INACTIVE");
            userRepository.save(user);
            refreshTokenRepository.deleteByUserId(user.getId());
        });
    }

    private void activateLinkedUser(Long userId) {
        if (userId == null) {
            return;
        }
        userRepository.findById(userId).ifPresent(user -> {
            if (!"ACTIVE".equals(user.getStatus())) {
                user.setStatus("ACTIVE");
                userRepository.save(user);
            }
        });
    }

    private void deleteLinkedUser(Long userId) {
        if (userId == null) {
            return;
        }
        refreshTokenRepository.deleteByUserId(userId);
        userRepository.deleteById(userId);
    }

    private void syncParentAccessForStudent(Long tenantId, Long studentId) {
        parentStudentLinkRepository.findAllByTenantIdAndStudentId(tenantId, studentId)
            .forEach(link -> syncParentUserAccess(tenantId, link.getParentUserId()));
    }

    private void syncParentUserAccess(Long tenantId, Long parentUserId) {
        if (parentUserId == null) {
            return;
        }
        List<ParentStudentLink> parentLinks =
            parentStudentLinkRepository.findAllByTenantIdAndParentUserId(tenantId, parentUserId);
        boolean anyActiveChild = parentLinks.stream().anyMatch(link ->
            studentRepository.findByIdAndTenantId(link.getStudentId(), tenantId)
                .map(s -> "ACTIVE".equals(s.getStatus()))
                .orElse(false));
        if (anyActiveChild) {
            userRepository.findById(parentUserId).ifPresent(user -> {
                if (!"ACTIVE".equals(user.getStatus())) {
                    user.setStatus("ACTIVE");
                    userRepository.save(user);
                }
            });
        } else {
            deactivateLinkedUser(parentUserId);
        }
    }

    private void syncStudentLogin(Student student, CreateStudentRequest request, Long tenantId) {
        if (request.isCreateLogin()) {
            if (request.getEmail() == null || request.getEmail().isBlank()) {
                throw new ConflictException("Email is required when creating student login");
            }
            if (student.getUserId() != null) {
                User user = userRepository.findById(student.getUserId()).orElseThrow();
                if (!normalizeEmail(request.getEmail()).equalsIgnoreCase(user.getEmail())
                    && userRepository.existsByEmailIgnoreCaseAndTenantId(
                        normalizeEmail(request.getEmail()), tenantId)) {
                    throw new ConflictException("Email already exists: " + request.getEmail());
                }
                user.setEmail(normalizeEmail(request.getEmail()));
                if (request.getPassword() != null && !request.getPassword().isBlank()) {
                    if (request.getPassword().length() < 6) {
                        throw new ConflictException("Password must be at least 6 characters");
                    }
                    user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
                }
                user.setStatus("ACTIVE");
                userRepository.save(user);
            } else {
                if (userRepository.existsByEmailIgnoreCaseAndTenantId(
                        normalizeEmail(request.getEmail()), tenantId)) {
                    throw new ConflictException("Email already exists: " + request.getEmail());
                }
                String password = request.getPassword() != null && !request.getPassword().isBlank()
                    ? request.getPassword() : "student123";
                if (password.length() < 6) {
                    throw new ConflictException("Password must be at least 6 characters");
                }
                User user = new User();
                user.setTenantId(tenantId);
                user.setEmail(normalizeEmail(request.getEmail()));
                user.setPasswordHash(passwordEncoder.encode(password));
                user.setFirstName(student.getName());
                user.setRole(UserRole.STUDENT);
                user.setStatus("ACTIVE");
                user = userRepository.save(user);
                student.setUserId(user.getId());
                studentRepository.save(student);
            }
        } else if (student.getUserId() != null) {
            User user = userRepository.findById(student.getUserId()).orElseThrow();
            boolean updated = false;

            if (request.getEmail() != null && !request.getEmail().isBlank()) {
                String normalizedEmail = normalizeEmail(request.getEmail());
                if (!normalizedEmail.equalsIgnoreCase(user.getEmail())) {
                    if (userRepository.existsByEmailIgnoreCaseAndTenantId(normalizedEmail, tenantId)) {
                        throw new ConflictException("Email already exists: " + request.getEmail());
                    }
                    user.setEmail(normalizedEmail);
                    updated = true;
                }
            }

            if (request.getPassword() != null && !request.getPassword().isBlank()) {
                if (request.getPassword().length() < 6) {
                    throw new ConflictException("Password must be at least 6 characters");
                }
                user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
                updated = true;
            }

            if (updated) {
                userRepository.save(user);
            }
        }
    }

    private void assertCanAccessStudent(UserPrincipal principal, Student student) {
        if (principal.getRole() == UserRole.TEACHER) {
            List<Long> teacherBatchIds = batchAccessService.teacherBatchIds(principal);
            if (teacherBatchIds.isEmpty()) {
                throw new AccessDeniedException("You do not have access to this student");
            }
            boolean enrolledInTeacherBatch = batchStudentRepository
                .findAllByTenantIdAndStudentIdAndStatus(
                    student.getTenantId(), student.getId(), "ACTIVE")
                .stream()
                .map(BatchStudent::getBatchId)
                .anyMatch(teacherBatchIds::contains);
            if (!enrolledInTeacherBatch
                && (student.getBatchId() == null || !teacherBatchIds.contains(student.getBatchId()))) {
                throw new AccessDeniedException("You do not have access to this student");
            }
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

    private Page<Student> pageStudentsEnrolledInBatch(Long tenantId, Long batchId, PageRequest pageable) {
        List<Long> studentIds = enrolledStudentIdsForBatch(tenantId, batchId);
        if (studentIds.isEmpty()) {
            return Page.empty(pageable);
        }
        return studentRepository.findAllByTenantIdAndIdInAndStatus(
            tenantId, studentIds, "ACTIVE", pageable);
    }

    private Page<Student> pageStudentsEnrolledInBatches(
            Long tenantId, List<Long> batchIds, String search, PageRequest pageable) {
        List<Long> studentIds = batchIds.stream()
            .flatMap(batchId -> enrolledStudentIdsForBatch(tenantId, batchId).stream())
            .distinct()
            .toList();
        if (studentIds.isEmpty()) {
            return Page.empty(pageable);
        }
        if (search != null && !search.isBlank()) {
            List<Student> matches = studentRepository
                .findAllByTenantIdAndIdInAndStatusOrderByNameAsc(tenantId, studentIds, "ACTIVE")
                .stream()
                .filter(student -> matchesStudentSearch(student, search.trim()))
                .toList();
            return slicePage(matches, pageable);
        }
        return studentRepository.findAllByTenantIdAndIdInAndStatus(
            tenantId, studentIds, "ACTIVE", pageable);
    }

    private List<Long> enrolledStudentIdsForBatch(Long tenantId, Long batchId) {
        return batchEnrollmentService.activeStudentIdsInBatch(tenantId, batchId);
    }

    private Page<Student> searchStudentsForTenant(Long tenantId, String search, PageRequest pageable) {
        String term = search.trim();
        List<Student> matches = studentRepository.findAllByTenantId(tenantId, Pageable.unpaged())
            .getContent()
            .stream()
            .filter(student -> matchesStudentSearch(student, term))
            .sorted(Comparator.comparing(
                (Student student) -> student.getName() != null ? student.getName().toLowerCase(Locale.ROOT) : "",
                Comparator.naturalOrder()))
            .toList();
        return slicePage(matches, pageable);
    }

    private boolean matchesStudentSearch(Student student, String search) {
        String term = search.toLowerCase();
        String digits = search.replaceAll("\\D", "");
        if (student.getName() != null && student.getName().toLowerCase().contains(term)) {
            return true;
        }
        return matchesPhone(student.getMobile(), search, digits)
            || matchesPhone(student.getParentMobile(), search, digits);
    }

    private boolean matchesPhone(String phone, String search, String digits) {
        if (phone == null || phone.isBlank()) {
            return false;
        }
        if (phone.contains(search)) {
            return true;
        }
        if (digits.isEmpty()) {
            return false;
        }
        return phone.replaceAll("\\D", "").contains(digits);
    }

    private List<StudentResponse> filterByStatus(List<StudentResponse> students, String status) {
        if (status == null || status.isBlank() || "ALL".equalsIgnoreCase(status)) {
            return students;
        }
        return students.stream()
            .filter(student -> status.equalsIgnoreCase(student.getStatus()))
            .toList();
    }

    private List<StudentResponse> sortStudentsByStatus(List<StudentResponse> students, String status) {
        if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
            return students;
        }
        return students.stream()
            .sorted(Comparator
                .comparing((StudentResponse student) -> "ACTIVE".equals(student.getStatus()) ? 0 : 1)
                .thenComparing(
                    student -> student.getName() != null ? student.getName().toLowerCase(Locale.ROOT) : "",
                    Comparator.naturalOrder()))
            .toList();
    }

    private Page<Student> slicePage(List<Student> students, PageRequest pageable) {
        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), students.size());
        if (start >= students.size()) {
            return Page.empty(pageable);
        }
        return new org.springframework.data.domain.PageImpl<>(
            students.subList(start, end), pageable, students.size());
    }

    private StudentResponse toResponse(Student student) {
        String batchName = null;
        String loginEmail = null;
        List<Long> enrolledBatchIds = batchStudentRepository
            .findAllByTenantIdAndStudentIdAndStatus(student.getTenantId(), student.getId(), "ACTIVE")
            .stream()
            .map(BatchStudent::getBatchId)
            .distinct()
            .collect(Collectors.toCollection(ArrayList::new));
        if ("ACTIVE".equals(student.getStatus())
            && student.getBatchId() != null
            && !enrolledBatchIds.contains(student.getBatchId())) {
            enrolledBatchIds.add(0, student.getBatchId());
        }
        List<String> enrolledBatchNames = "ACTIVE".equals(student.getStatus())
            ? enrolledBatchIds.stream()
                .map(batchId -> batchRepository.findByIdAndTenantId(batchId, student.getTenantId())
                    .map(Batch::getName)
                    .orElse(null))
                .toList()
            : List.of();
        if (student.getBatchId() != null && "ACTIVE".equals(student.getStatus())) {
            batchName = batchRepository.findByIdAndTenantId(student.getBatchId(), student.getTenantId())
                .map(Batch::getName)
                .orElse(null);
        }
        if (student.getUserId() != null) {
            loginEmail = userRepository.findById(student.getUserId())
                .map(User::getEmail)
                .orElse(null);
        }
        Boolean hasParentLogin = false;
        String parentLoginEmail = null;
        String parentFirstName = null;
        String parentLastName = null;
        List<ParentStudentLink> parentLinks = parentStudentLinkRepository
            .findAllByTenantIdAndStudentId(student.getTenantId(), student.getId());
        if (!parentLinks.isEmpty()) {
            hasParentLogin = true;
            User parentUser = userRepository.findById(parentLinks.get(0).getParentUserId()).orElse(null);
            if (parentUser != null) {
                parentLoginEmail = parentUser.getEmail();
                parentFirstName = parentUser.getFirstName();
                parentLastName = parentUser.getLastName();
            }
        }
        return StudentResponse.builder()
            .id(student.getId())
            .name(student.getName())
            .mobile(student.getMobile())
            .parentMobile(student.getParentMobile())
            .parentEmail(student.getParentEmail())
            .batchId("ACTIVE".equals(student.getStatus()) ? student.getBatchId() : null)
            .batchName(batchName)
            .enrolledBatchIds("ACTIVE".equals(student.getStatus()) ? enrolledBatchIds : List.of())
            .enrolledBatchNames(enrolledBatchNames)
            .admissionDate(student.getAdmissionDate())
            .status(student.getStatus())
            .loginEmail(loginEmail)
            .hasLogin(student.getUserId() != null)
            .hasParentLogin(hasParentLogin)
            .parentLoginEmail(parentLoginEmail)
            .parentFirstName(parentFirstName)
            .parentLastName(parentLastName)
            .createdAt(student.getCreatedAt())
            .build();
    }

    private String normalizeEmail(String email) {
        if (email == null || email.isBlank()) {
            return null;
        }
        return email.trim().toLowerCase();
    }

    private String normalizeOptionalMobile(String mobile, String label) {
        if (mobile == null || mobile.isBlank()) {
            return null;
        }
        return normalizeTenDigitMobile(mobile, label);
    }

    private String normalizeRequiredMobile(String mobile, String label) {
        if (mobile == null || mobile.isBlank()) {
            throw new ConflictException(label + " is required for SMS alerts");
        }
        return normalizeTenDigitMobile(mobile, label);
    }

    private String normalizeTenDigitMobile(String mobile, String label) {
        String digits = mobile.replaceAll("\\D", "");
        if (digits.length() == 12 && digits.startsWith("91")) {
            digits = digits.substring(2);
        }
        if (digits.length() == 11 && digits.startsWith("0")) {
            digits = digits.substring(1);
        }
        if (digits.length() != 10) {
            throw new ConflictException(label + " must be a 10-digit number");
        }
        return digits;
    }

    private void assertParentContact(CreateStudentRequest request) {
        if (request.getParentMobile() == null || request.getParentMobile().isBlank()) {
            throw new ConflictException("Parent mobile is required for SMS alerts");
        }
        if (request.getParentEmail() == null || request.getParentEmail().isBlank()) {
            throw new ConflictException("Parent email is required for email alerts");
        }
    }
}
