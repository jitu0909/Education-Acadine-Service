package com.acadine.education.assignment;

import com.acadine.education.assignment.dto.AssignmentResponse;
import com.acadine.education.assignment.dto.AssignmentSubmissionResponse;
import com.acadine.education.assignment.dto.CreateAssignmentRequest;
import com.acadine.education.assignment.dto.EvaluateSubmissionRequest;
import com.acadine.education.assignment.dto.SubmitAssignmentRequest;
import com.acadine.education.assignment.entity.Assignment;
import com.acadine.education.assignment.entity.AssignmentSubmission;
import com.acadine.education.assignment.repository.AssignmentRepository;
import com.acadine.education.assignment.repository.AssignmentSubmissionRepository;
import com.acadine.education.batch.entity.Batch;
import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.common.exception.ConflictException;
import com.acadine.education.common.exception.ResourceNotFoundException;
import com.acadine.education.common.security.BatchAccessService;
import com.acadine.education.common.security.UserPrincipal;
import com.acadine.education.student.entity.Student;
import com.acadine.education.student.repository.StudentRepository;
import com.acadine.education.subject.entity.Subject;
import com.acadine.education.subject.repository.SubjectRepository;
import com.acadine.education.user.entity.UserRole;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;
    private final AssignmentSubmissionRepository submissionRepository;
    private final BatchRepository batchRepository;
    private final SubjectRepository subjectRepository;
    private final StudentRepository studentRepository;
    private final BatchAccessService batchAccessService;

    public List<AssignmentResponse> list(UserPrincipal principal, Long batchId) {
        Long tenantId = assignmentRepository.requireTenantId();
        List<Assignment> assignments = assignmentRepository.findAllByTenantIdOrderByCreatedAtDesc(tenantId);

        if (batchId != null) {
            assignments = assignments.stream()
                .filter(a -> batchId.equals(a.getBatchId()))
                .toList();
        }

        if (principal.getRole() == UserRole.TEACHER) {
            List<Long> batchIds = batchAccessService.teacherBatchIds(principal);
            assignments = assignments.stream()
                .filter(a -> batchIds.contains(a.getBatchId()))
                .toList();
        } else if (principal.getRole() == UserRole.STUDENT) {
            Long studentBatchId = principal.getBatchId();
            assignments = assignments.stream()
                .filter(a -> "PUBLISHED".equals(a.getStatus()))
                .filter(a -> studentBatchId != null && studentBatchId.equals(a.getBatchId()))
                .toList();
        }

        return assignments.stream()
            .map(a -> toResponse(a, tenantId, principal))
            .toList();
    }

    public AssignmentResponse getById(UserPrincipal principal, Long id) {
        Assignment assignment = assignmentRepository.getByIdForCurrentTenant(id);
        assertCanAccessAssignment(principal, assignment);
        return toResponse(assignment, assignment.getTenantId(), principal);
    }

    @Transactional
    public AssignmentResponse create(CreateAssignmentRequest request, UserPrincipal principal) {
        Long tenantId = assignmentRepository.requireTenantId();
        batchAccessService.assertCanAccessBatch(principal, request.getBatchId());
        validateSubject(request.getSubjectId(), tenantId);

        Assignment assignment = new Assignment();
        assignment.setBatchId(request.getBatchId());
        assignment.setSubjectId(request.getSubjectId());
        assignment.setTitle(request.getTitle());
        assignment.setDescription(request.getDescription());
        assignment.setDueDate(request.getDueDate());
        assignment.setMaxMarks(request.getMaxMarks());
        assignment.setStatus(request.getStatus() != null ? request.getStatus() : "DRAFT");
        assignment.setCreatedBy(principal.getId());
        return toResponse(assignmentRepository.save(assignment), tenantId, principal);
    }

    @Transactional
    public AssignmentResponse publish(Long id, UserPrincipal principal) {
        Assignment assignment = assignmentRepository.getByIdForCurrentTenant(id);
        assertCanManageAssignment(principal, assignment);
        assignment.setStatus("PUBLISHED");
        return toResponse(assignmentRepository.save(assignment), assignment.getTenantId(), principal);
    }

    @Transactional
    public void delete(Long id, UserPrincipal principal) {
        Assignment assignment = assignmentRepository.getByIdForCurrentTenant(id);
        assertCanManageAssignment(principal, assignment);
        assignmentRepository.delete(assignment);
    }

    public List<AssignmentSubmissionResponse> listSubmissions(UserPrincipal principal, Long assignmentId) {
        Assignment assignment = assignmentRepository.getByIdForCurrentTenant(assignmentId);
        assertCanManageAssignment(principal, assignment);
        Long tenantId = assignmentRepository.requireTenantId();
        return submissionRepository.findAllByTenantIdAndAssignmentIdOrderBySubmittedAtDesc(
                tenantId, assignmentId)
            .stream()
            .map(s -> toSubmissionResponse(s, tenantId))
            .toList();
    }

    @Transactional
    public AssignmentSubmissionResponse submit(
            Long assignmentId, SubmitAssignmentRequest request, UserPrincipal principal) {
        if (principal.getRole() != UserRole.STUDENT || principal.getStudentId() == null) {
            throw new AccessDeniedException("Only students can submit assignments");
        }

        Assignment assignment = assignmentRepository.getByIdForCurrentTenant(assignmentId);
        if (!"PUBLISHED".equals(assignment.getStatus())) {
            throw new ConflictException("This assignment is not open for submission");
        }
        batchAccessService.assertCanAccessBatch(principal, assignment.getBatchId());

        if (request.getContent() == null || request.getContent().isBlank()) {
            if (request.getFileUrl() == null || request.getFileUrl().isBlank()) {
                throw new ConflictException("Submission content or file URL is required");
            }
        }

        Long tenantId = assignmentRepository.requireTenantId();
        submissionRepository.findByTenantIdAndAssignmentIdAndStudentId(
                tenantId, assignmentId, principal.getStudentId())
            .ifPresent(existing -> {
                throw new ConflictException("You have already submitted this assignment");
            });

        AssignmentSubmission submission = new AssignmentSubmission();
        submission.setAssignmentId(assignmentId);
        submission.setStudentId(principal.getStudentId());
        submission.setContent(request.getContent());
        submission.setFileUrl(request.getFileUrl());
        submission.setSubmittedAt(Instant.now());
        submission.setStatus("SUBMITTED");
        return toSubmissionResponse(submissionRepository.save(submission), tenantId);
    }

    @Transactional
    public AssignmentSubmissionResponse evaluate(
            Long assignmentId, Long submissionId, EvaluateSubmissionRequest request, UserPrincipal principal) {
        Assignment assignment = assignmentRepository.getByIdForCurrentTenant(assignmentId);
        assertCanManageAssignment(principal, assignment);

        AssignmentSubmission submission = submissionRepository.getByIdForCurrentTenant(submissionId);
        if (!submission.getAssignmentId().equals(assignmentId)) {
            throw new ResourceNotFoundException("Assignment submission", submissionId);
        }

        if (assignment.getMaxMarks() != null
            && request.getMarksObtained().compareTo(assignment.getMaxMarks()) > 0) {
            throw new ConflictException("Marks cannot exceed max marks: " + assignment.getMaxMarks());
        }

        submission.setMarksObtained(request.getMarksObtained());
        submission.setFeedback(request.getFeedback());
        submission.setStatus("EVALUATED");
        return toSubmissionResponse(
            submissionRepository.save(submission), assignmentRepository.requireTenantId());
    }

    private void assertCanAccessAssignment(UserPrincipal principal, Assignment assignment) {
        if (principal.getRole() == UserRole.INSTITUTE_ADMIN) {
            return;
        }
        if (principal.getRole() == UserRole.TEACHER || principal.getRole() == UserRole.STUDENT) {
            batchAccessService.assertCanAccessBatch(principal, assignment.getBatchId());
            if (principal.getRole() == UserRole.STUDENT && !"PUBLISHED".equals(assignment.getStatus())) {
                throw new AccessDeniedException("This assignment is not published");
            }
            return;
        }
        throw new AccessDeniedException("Access denied");
    }

    private void assertCanManageAssignment(UserPrincipal principal, Assignment assignment) {
        if (principal.getRole() == UserRole.INSTITUTE_ADMIN) {
            return;
        }
        if (principal.getRole() == UserRole.TEACHER) {
            batchAccessService.assertCanAccessBatch(principal, assignment.getBatchId());
            return;
        }
        throw new AccessDeniedException("You cannot manage this assignment");
    }

    private void validateSubject(Long subjectId, Long tenantId) {
        if (subjectId != null) {
            subjectRepository.findByIdAndTenantId(subjectId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Subject", subjectId));
        }
    }

    private AssignmentResponse toResponse(Assignment assignment, Long tenantId, UserPrincipal principal) {
        String batchName = batchRepository.findByIdAndTenantId(assignment.getBatchId(), tenantId)
            .map(Batch::getName)
            .orElse(null);
        String subjectName = null;
        if (assignment.getSubjectId() != null) {
            subjectName = subjectRepository.findByIdAndTenantId(assignment.getSubjectId(), tenantId)
                .map(Subject::getName)
                .orElse(null);
        }

        long submissionCount = submissionRepository.countByTenantIdAndAssignmentId(
            tenantId, assignment.getId());

        AssignmentResponse.AssignmentSubmissionSummary mySubmission = null;
        if (principal.getRole() == UserRole.STUDENT && principal.getStudentId() != null) {
            mySubmission = submissionRepository
                .findByTenantIdAndAssignmentIdAndStudentId(
                    tenantId, assignment.getId(), principal.getStudentId())
                .map(s -> AssignmentResponse.AssignmentSubmissionSummary.builder()
                    .id(s.getId())
                    .status(s.getStatus())
                    .marksObtained(s.getMarksObtained())
                    .submittedAt(s.getSubmittedAt())
                    .build())
                .orElse(null);
        }

        return AssignmentResponse.builder()
            .id(assignment.getId())
            .batchId(assignment.getBatchId())
            .batchName(batchName)
            .subjectId(assignment.getSubjectId())
            .subjectName(subjectName)
            .title(assignment.getTitle())
            .description(assignment.getDescription())
            .dueDate(assignment.getDueDate())
            .maxMarks(assignment.getMaxMarks())
            .status(assignment.getStatus())
            .createdAt(assignment.getCreatedAt())
            .submissionCount(submissionCount)
            .mySubmission(mySubmission)
            .build();
    }

    private AssignmentSubmissionResponse toSubmissionResponse(AssignmentSubmission submission, Long tenantId) {
        String studentName = studentRepository.findByIdAndTenantId(submission.getStudentId(), tenantId)
            .map(Student::getName)
            .orElse(null);

        return AssignmentSubmissionResponse.builder()
            .id(submission.getId())
            .assignmentId(submission.getAssignmentId())
            .studentId(submission.getStudentId())
            .studentName(studentName)
            .content(submission.getContent())
            .fileUrl(submission.getFileUrl())
            .submittedAt(submission.getSubmittedAt())
            .marksObtained(submission.getMarksObtained())
            .feedback(submission.getFeedback())
            .status(submission.getStatus())
            .build();
    }
}
