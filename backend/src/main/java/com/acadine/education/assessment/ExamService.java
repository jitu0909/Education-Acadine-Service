package com.acadine.education.assessment;

import com.acadine.education.assessment.dto.BulkExamResultsRequest;
import com.acadine.education.assessment.dto.CreateExamRequest;
import com.acadine.education.assessment.dto.ExamResponse;
import com.acadine.education.assessment.dto.ExamResultResponse;
import com.acadine.education.assessment.dto.TopicPerformanceResponse;
import com.acadine.education.assessment.entity.Exam;
import com.acadine.education.assessment.entity.ExamResult;
import com.acadine.education.assessment.repository.ExamRepository;
import com.acadine.education.assessment.repository.ExamResultRepository;
import com.acadine.education.batch.entity.Batch;
import com.acadine.education.batch.entity.BatchStudent;
import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.batch.repository.BatchStudentRepository;
import com.acadine.education.common.exception.ConflictException;
import com.acadine.education.common.exception.ResourceNotFoundException;
import com.acadine.education.common.security.BatchAccessService;
import com.acadine.education.common.security.ParentAccessService;
import com.acadine.education.common.security.UserPrincipal;
import com.acadine.education.student.entity.Student;
import com.acadine.education.student.repository.StudentRepository;
import com.acadine.education.subject.entity.Subject;
import com.acadine.education.subject.repository.SubjectRepository;
import com.acadine.education.notification.NotificationService;
import com.acadine.education.user.entity.UserRole;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class ExamService {

    private static final BigDecimal WEAK_THRESHOLD = new BigDecimal("60");

    private final ExamRepository examRepository;
    private final ExamResultRepository examResultRepository;
    private final BatchRepository batchRepository;
    private final BatchStudentRepository batchStudentRepository;
    private final SubjectRepository subjectRepository;
    private final StudentRepository studentRepository;
    private final BatchAccessService batchAccessService;
    private final ParentAccessService parentAccessService;
    private final NotificationService notificationService;

    @Value("${app.public-base-url:http://localhost:3000}")
    private String publicBaseUrl;

    public List<ExamResponse> listExams(UserPrincipal principal, Long batchId) {
        Long tenantId = examRepository.requireTenantId();
        List<Exam> exams = examRepository.findAllByTenantIdOrderByCreatedAtDesc(tenantId);

        if (batchId != null) {
            exams = exams.stream().filter(e -> batchId.equals(e.getBatchId())).toList();
        }

        if (principal.getRole() == UserRole.TEACHER) {
            List<Long> batchIds = batchAccessService.teacherBatchIds(principal);
            exams = exams.stream().filter(e -> batchIds.contains(e.getBatchId())).toList();
        } else if (principal.getRole() == UserRole.STUDENT) {
            List<Long> studentBatchIds = resolveStudentBatchIds(tenantId, principal.getStudentId(), principal.getBatchId());
            exams = exams.stream()
                .filter(e -> "PUBLISHED".equals(e.getStatus()))
                .filter(e -> studentBatchIds.contains(e.getBatchId()))
                .toList();
        } else if (principal.getRole() == UserRole.PARENT) {
            List<Long> batchIds = resolveParentBatchIds(tenantId, principal);
            exams = exams.stream()
                .filter(e -> "PUBLISHED".equals(e.getStatus()))
                .filter(e -> batchIds.contains(e.getBatchId()))
                .toList();
        }

        return exams.stream().map(e -> toExamResponse(e, tenantId)).toList();
    }

    @Transactional
    public ExamResponse createExam(CreateExamRequest request, UserPrincipal principal) {
        Long tenantId = examRepository.requireTenantId();
        batchAccessService.assertCanAccessBatch(principal, request.getBatchId());
        if (request.getSubjectId() != null) {
            subjectRepository.findByIdAndTenantId(request.getSubjectId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Subject", request.getSubjectId()));
        }

        Exam exam = new Exam();
        exam.setBatchId(request.getBatchId());
        exam.setSubjectId(request.getSubjectId());
        exam.setTitle(request.getTitle());
        exam.setDescription(request.getDescription());
        exam.setTopic(request.getTopic());
        exam.setScheduledAt(request.getScheduledAt());
        exam.setMaxMarks(request.getMaxMarks());
        exam.setStatus(request.getStatus() != null ? request.getStatus() : "DRAFT");
        exam.setCreatedBy(principal.getId());
        return toExamResponse(examRepository.save(exam), tenantId);
    }

    @Transactional
    public ExamResponse publishExam(Long id, UserPrincipal principal) {
        Exam exam = examRepository.getByIdForCurrentTenant(id);
        assertCanManageExam(principal, exam);
        exam.setStatus("PUBLISHED");
        return toExamResponse(examRepository.save(exam), exam.getTenantId());
    }

    @Transactional
    public ExamResponse updateExam(Long id, CreateExamRequest request, UserPrincipal principal) {
        Exam exam = examRepository.getByIdForCurrentTenant(id);
        assertCanManageExam(principal, exam);
        Long tenantId = examRepository.requireTenantId();
        batchAccessService.assertCanAccessBatch(principal, request.getBatchId());
        if (request.getSubjectId() != null) {
            subjectRepository.findByIdAndTenantId(request.getSubjectId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Subject", request.getSubjectId()));
        }
        exam.setBatchId(request.getBatchId());
        exam.setSubjectId(request.getSubjectId());
        exam.setTitle(request.getTitle());
        exam.setDescription(request.getDescription());
        exam.setTopic(request.getTopic());
        exam.setScheduledAt(request.getScheduledAt());
        exam.setMaxMarks(request.getMaxMarks());
        if (request.getStatus() != null) {
            exam.setStatus(request.getStatus());
        }
        return toExamResponse(examRepository.save(exam), tenantId);
    }

    @Transactional
    public void deleteExam(Long id, UserPrincipal principal) {
        Exam exam = examRepository.getByIdForCurrentTenant(id);
        assertCanManageExam(principal, exam);
        Long tenantId = exam.getTenantId();
        examResultRepository.deleteAll(
            examResultRepository.findAllByTenantIdAndTestIdOrderByCreatedAtDesc(tenantId, id));
        examRepository.delete(exam);
    }

    @Transactional
    public List<ExamResultResponse> saveResults(
            Long examId, BulkExamResultsRequest request, UserPrincipal principal) {
        Exam exam = examRepository.getByIdForCurrentTenant(examId);
        assertCanManageExam(principal, exam);
        Long tenantId = examRepository.requireTenantId();

        if (request.getResults() == null || request.getResults().isEmpty()) {
            throw new IllegalStateException("Enter marks for at least one student");
        }

        List<ExamResultResponse> saved = new ArrayList<>();
        for (var entry : request.getResults()) {
            Student student = studentRepository.findByIdAndTenantId(entry.getStudentId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", entry.getStudentId()));

            if (entry.getMarksObtained().compareTo(BigDecimal.ZERO) < 0) {
                throw new ConflictException("Marks cannot be negative for " + student.getName());
            }

            if (exam.getMaxMarks() != null
                && entry.getMarksObtained().compareTo(exam.getMaxMarks()) > 0) {
                throw new ConflictException(
                    "Marks for " + student.getName() + " cannot exceed " + exam.getMaxMarks());
            }

            ExamResult result = examResultRepository
                .findByTenantIdAndTestIdAndStudentId(tenantId, examId, entry.getStudentId())
                .orElse(new ExamResult());
            boolean wasPublished = result.getId() != null && "PUBLISHED".equals(result.getStatus());
            BigDecimal previousMarks = result.getMarksObtained();

            result.setTestId(examId);
            result.setStudentId(entry.getStudentId());
            result.setMarksObtained(entry.getMarksObtained());
            result.setGrade(calculateGrade(entry.getMarksObtained(), exam.getMaxMarks()));
            result.setRemarks(entry.getRemarks());
            result.setStatus("PUBLISHED");
            if (result.getPublicReportToken() == null || result.getPublicReportToken().isBlank()) {
                result.setPublicReportToken(ReportTokenGenerator.generate());
            }
            if (entry.getAnswerSheetUrl() != null && !entry.getAnswerSheetUrl().isBlank()) {
                result.setAnswerSheetUrl(entry.getAnswerSheetUrl().trim());
            }

            ExamResult savedResult = examResultRepository.save(result);
            Batch batch = exam.getBatchId() != null
                ? batchRepository.findByIdAndTenantId(exam.getBatchId(), tenantId).orElse(null)
                : null;
            boolean marksChanged = previousMarks == null
                || previousMarks.compareTo(entry.getMarksObtained()) != 0;
            if (!wasPublished || marksChanged) {
                notificationService.notifyExamResultPublished(savedResult, exam, student, batch, tenantId);
            }
            saved.add(toResultResponse(savedResult, exam, tenantId));
        }
        return saved;
    }

    public List<ExamResultResponse> listExamResults(UserPrincipal principal, Long examId) {
        Exam exam = examRepository.getByIdForCurrentTenant(examId);
        assertCanManageExam(principal, exam);
        Long tenantId = examRepository.requireTenantId();
        return examResultRepository.findAllByTenantIdAndTestIdOrderByCreatedAtDesc(tenantId, examId)
            .stream()
            .map(r -> toResultResponse(r, exam, tenantId))
            .toList();
    }

    public List<ExamResultResponse> listStudentResults(UserPrincipal principal, Long studentId) {
        assertCanViewStudentResults(principal, studentId);
        Long tenantId = examRepository.requireTenantId();

        List<ExamResult> scoredResults = examResultRepository
            .findAllByTenantIdAndStudentIdOrderByCreatedAtDesc(tenantId, studentId)
            .stream()
            .filter(r -> "PUBLISHED".equals(r.getStatus()))
            .toList();

        Map<Long, ExamResult> resultByTestId = new HashMap<>();
        for (ExamResult result : scoredResults) {
            resultByTestId.putIfAbsent(result.getTestId(), result);
        }

        Long primaryBatchId = principal.getRole() == UserRole.STUDENT ? principal.getBatchId() : null;
        List<Long> batchIds = resolveStudentBatchIds(tenantId, studentId, primaryBatchId);
        if (batchIds.isEmpty()) {
            return scoredResults.stream()
                .map(r -> {
                    Exam exam = examRepository.findByIdAndTenantId(r.getTestId(), tenantId).orElse(null);
                    return exam != null ? toResultResponse(r, exam, tenantId) : null;
                })
                .filter(r -> r != null)
                .toList();
        }

        List<Exam> publishedExams = examRepository.findAllByTenantIdOrderByCreatedAtDesc(tenantId).stream()
            .filter(e -> "PUBLISHED".equals(e.getStatus()))
            .filter(e -> batchIds.contains(e.getBatchId()))
            .toList();

        Set<Long> includedTestIds = new HashSet<>();
        List<ExamResultResponse> responses = new ArrayList<>();

        for (Exam exam : publishedExams) {
            long resultCount = examResultRepository.countByTenantIdAndTestId(tenantId, exam.getId());
            ExamResult existing = resultByTestId.get(exam.getId());
            if (existing != null) {
                responses.add(toResultResponse(existing, exam, tenantId));
                includedTestIds.add(exam.getId());
            } else if (resultCount > 0) {
                responses.add(ExamResultResponse.builder()
                    .testId(exam.getId())
                    .testTitle(exam.getTitle())
                    .topic(exam.getTopic())
                    .studentId(studentId)
                    .maxMarks(exam.getMaxMarks())
                    .status("MISSED")
                    .outcome("MISSED")
                    .createdAt(exam.getCreatedAt())
                    .build());
                includedTestIds.add(exam.getId());
            }
        }

        for (ExamResult result : scoredResults) {
            if (includedTestIds.contains(result.getTestId())) {
                continue;
            }
            Exam exam = examRepository.findByIdAndTenantId(result.getTestId(), tenantId).orElse(null);
            if (exam != null) {
                responses.add(toResultResponse(result, exam, tenantId));
            }
        }

        return responses;
    }

    public List<TopicPerformanceResponse> weakTopics(UserPrincipal principal, Long studentId) {
        assertCanViewStudentResults(principal, studentId);
        Long tenantId = examRepository.requireTenantId();
        return buildTopicPerformanceForStudent(tenantId, studentId);
    }

    public List<TopicPerformanceResponse> buildTopicPerformanceForStudent(Long tenantId, Long studentId) {
        List<ExamResult> results = examResultRepository
            .findAllByTenantIdAndStudentIdOrderByCreatedAtDesc(tenantId, studentId)
            .stream()
            .filter(r -> "PUBLISHED".equals(r.getStatus()))
            .toList();

        Map<String, List<BigDecimal>> byTopic = new HashMap<>();
        for (ExamResult result : results) {
            Exam exam = examRepository.findByIdAndTenantId(result.getTestId(), tenantId).orElse(null);
            if (exam == null || exam.getMaxMarks() == null
                || exam.getMaxMarks().compareTo(BigDecimal.ZERO) <= 0) {
                continue;
            }
            String topic = exam.getTopic() != null && !exam.getTopic().isBlank()
                ? exam.getTopic()
                : exam.getTitle();
            BigDecimal pct = result.getMarksObtained()
                .multiply(new BigDecimal("100"))
                .divide(exam.getMaxMarks(), 2, RoundingMode.HALF_UP);
            byTopic.computeIfAbsent(topic, k -> new ArrayList<>()).add(pct);
        }

        List<TopicPerformanceResponse> topics = new ArrayList<>();
        for (var entry : byTopic.entrySet()) {
            BigDecimal avg = entry.getValue().stream()
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .divide(BigDecimal.valueOf(entry.getValue().size()), 2, RoundingMode.HALF_UP);
            topics.add(TopicPerformanceResponse.builder()
                .topic(entry.getKey())
                .attemptCount(entry.getValue().size())
                .averagePercentage(avg)
                .weak(avg.compareTo(WEAK_THRESHOLD) < 0)
                .build());
        }
        topics.sort((a, b) -> a.getAveragePercentage().compareTo(b.getAveragePercentage()));
        return topics;
    }

    private List<Long> resolveStudentBatchIds(Long tenantId, Long studentId, Long primaryBatchId) {
        if (studentId == null) {
            return primaryBatchId != null ? List.of(primaryBatchId) : List.of();
        }
        List<Long> batchIds = batchStudentRepository
            .findAllByTenantIdAndStudentIdAndStatus(tenantId, studentId, "ACTIVE")
            .stream()
            .map(BatchStudent::getBatchId)
            .distinct()
            .toList();
        if (!batchIds.isEmpty()) {
            return batchIds;
        }
        if (primaryBatchId != null) {
            return List.of(primaryBatchId);
        }
        return studentRepository.findByIdAndTenantId(studentId, tenantId)
            .map(Student::getBatchId)
            .map(List::of)
            .orElse(List.of());
    }

    private List<Long> resolveParentBatchIds(Long tenantId, UserPrincipal principal) {
        return principal.getLinkedStudentIds().stream()
            .map(id -> studentRepository.findByIdAndTenantId(id, tenantId).map(Student::getBatchId))
            .filter(opt -> opt.isPresent() && opt.get() != null)
            .map(opt -> opt.get())
            .distinct()
            .toList();
    }

    private void assertCanManageExam(UserPrincipal principal, Exam exam) {
        if (principal.getRole() == UserRole.INSTITUTE_ADMIN) {
            return;
        }
        if (principal.getRole() == UserRole.TEACHER) {
            batchAccessService.assertCanAccessBatch(principal, exam.getBatchId());
            return;
        }
        throw new AccessDeniedException("You cannot manage this test");
    }

    private void assertCanViewStudentResults(UserPrincipal principal, Long studentId) {
        if (principal.getRole() == UserRole.INSTITUTE_ADMIN || principal.getRole() == UserRole.TEACHER) {
            return;
        }
        if (principal.getRole() == UserRole.STUDENT) {
            if (principal.getStudentId() == null || !principal.getStudentId().equals(studentId)) {
                throw new AccessDeniedException("Access denied");
            }
            return;
        }
        if (principal.getRole() == UserRole.PARENT) {
            parentAccessService.assertCanAccessStudent(principal, studentId);
            return;
        }
        throw new AccessDeniedException("Access denied");
    }

    private String calculateGrade(BigDecimal marks, BigDecimal maxMarks) {
        if (marks == null || maxMarks == null || maxMarks.compareTo(BigDecimal.ZERO) <= 0) {
            return null;
        }
        BigDecimal pct = marks.multiply(new BigDecimal("100")).divide(maxMarks, 0, RoundingMode.HALF_UP);
        int p = pct.intValue();
        if (p >= 90) return "A";
        if (p >= 75) return "B";
        if (p >= 60) return "C";
        if (p >= 40) return "D";
        return "F";
    }

    private ExamResponse toExamResponse(Exam exam, Long tenantId) {
        String batchName = batchRepository.findByIdAndTenantId(exam.getBatchId(), tenantId)
            .map(Batch::getName).orElse(null);
        String subjectName = null;
        if (exam.getSubjectId() != null) {
            subjectName = subjectRepository.findByIdAndTenantId(exam.getSubjectId(), tenantId)
                .map(Subject::getName).orElse(null);
        }
        long resultCount = examResultRepository.countByTenantIdAndTestId(tenantId, exam.getId());

        return ExamResponse.builder()
            .id(exam.getId())
            .batchId(exam.getBatchId())
            .batchName(batchName)
            .subjectId(exam.getSubjectId())
            .subjectName(subjectName)
            .title(exam.getTitle())
            .description(exam.getDescription())
            .topic(exam.getTopic())
            .scheduledAt(exam.getScheduledAt())
            .maxMarks(exam.getMaxMarks())
            .status(exam.getStatus())
            .createdAt(exam.getCreatedAt())
            .resultCount(resultCount)
            .build();
    }

    private ExamResultResponse toResultResponse(ExamResult result, Exam exam, Long tenantId) {
        String studentName = studentRepository.findByIdAndTenantId(result.getStudentId(), tenantId)
            .map(Student::getName).orElse(null);
        BigDecimal percentage = null;
        if (result.getMarksObtained() != null && exam.getMaxMarks() != null
            && exam.getMaxMarks().compareTo(BigDecimal.ZERO) > 0) {
            percentage = result.getMarksObtained()
                .multiply(new BigDecimal("100"))
                .divide(exam.getMaxMarks(), 2, RoundingMode.HALF_UP);
        }

        return ExamResultResponse.builder()
            .id(result.getId())
            .testId(exam.getId())
            .testTitle(exam.getTitle())
            .topic(exam.getTopic())
            .studentId(result.getStudentId())
            .studentName(studentName)
            .marksObtained(result.getMarksObtained())
            .maxMarks(exam.getMaxMarks())
            .percentage(percentage)
            .grade(result.getGrade())
            .remarks(result.getRemarks())
            .status(result.getStatus())
            .outcome("SCORED")
            .createdAt(result.getCreatedAt())
            .publicReportToken(result.getPublicReportToken())
            .answerSheetUrl(result.getAnswerSheetUrl())
            .publicReportUrl(result.getPublicReportToken() != null
                ? publicBaseUrl + "/public-report/" + result.getPublicReportToken()
                : null)
            .build();
    }
}
