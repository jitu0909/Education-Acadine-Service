package com.acadine.education.parent;

import com.acadine.education.assessment.ExamService;
import com.acadine.education.assessment.dto.ExamResultResponse;
import com.acadine.education.assessment.dto.TopicPerformanceResponse;
import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.common.exception.ConflictException;
import com.acadine.education.common.security.ParentAccessService;
import com.acadine.education.common.security.UserPrincipal;
import com.acadine.education.fee.FeeService;
import com.acadine.education.parent.dto.CreateParentLoginRequest;
import com.acadine.education.parent.dto.ParentChildDashboardResponse;
import com.acadine.education.parent.dto.ParentChildSummaryResponse;
import com.acadine.education.parent.entity.ParentStudentLink;
import com.acadine.education.parent.repository.ParentStudentLinkRepository;
import com.acadine.education.student.StudentService;
import com.acadine.education.student.dto.StudentAttendanceHistoryResponse;
import com.acadine.education.student.entity.Student;
import com.acadine.education.student.repository.StudentRepository;
import com.acadine.education.user.entity.User;
import com.acadine.education.user.entity.UserRole;
import com.acadine.education.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ParentService {

    private final ParentStudentLinkRepository parentStudentLinkRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final BatchRepository batchRepository;
    private final ParentAccessService parentAccessService;
    private final StudentService studentService;
    private final FeeService feeService;
    private final ExamService examService;

    public List<ParentChildSummaryResponse> listChildren(UserPrincipal principal) {
        if (principal.getRole() != UserRole.PARENT) {
            throw new AccessDeniedException("Parent access only");
        }
        Long tenantId = parentStudentLinkRepository.requireTenantId();
        return parentStudentLinkRepository.findAllByTenantIdAndParentUserId(tenantId, principal.getId())
            .stream()
            .map(link -> {
                Student student = studentRepository.getByIdForCurrentTenant(link.getStudentId());
                String batchName = student.getBatchId() != null
                    ? batchRepository.findByIdAndTenantId(student.getBatchId(), tenantId)
                        .map(b -> b.getName()).orElse(null)
                    : null;
                return ParentChildSummaryResponse.builder()
                    .studentId(student.getId())
                    .studentName(student.getName())
                    .batchName(batchName)
                    .build();
            })
            .toList();
    }

    public ParentChildDashboardResponse getChildDashboard(UserPrincipal principal, Long studentId) {
        parentAccessService.assertCanAccessStudent(principal, studentId);
        Long tenantId = parentStudentLinkRepository.requireTenantId();
        Student student = studentRepository.getByIdForCurrentTenant(studentId);

        StudentAttendanceHistoryResponse attendance =
            studentService.getStudentAttendance(principal, studentId, null, null);

        List<ExamResultResponse> results = examService.listStudentResults(principal, studentId);
        List<TopicPerformanceResponse> topics = examService.weakTopics(principal, studentId);

        BigDecimal avgScore = null;
        if (!results.isEmpty()) {
            avgScore = results.stream()
                .map(ExamResultResponse::getPercentage)
                .filter(p -> p != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .divide(BigDecimal.valueOf(results.size()), 2, RoundingMode.HALF_UP);
        }

        long weakCount = topics.stream().filter(TopicPerformanceResponse::isWeak).count();
        String batchName = student.getBatchId() != null
            ? batchRepository.findByIdAndTenantId(student.getBatchId(), tenantId)
                .map(b -> b.getName()).orElse(null)
            : null;

        return ParentChildDashboardResponse.builder()
            .studentId(student.getId())
            .studentName(student.getName())
            .batchName(batchName)
            .attendance(attendance)
            .pendingFeeCount(feeService.countPendingFeesForStudent(studentId))
            .pendingFeeBalance(feeService.pendingBalanceForStudent(studentId))
            .recentResults(results.stream().limit(10).toList())
            .topicPerformance(topics)
            .averageScorePercentage(avgScore)
            .weakTopicCount(weakCount)
            .build();
    }

    @Transactional
    public ParentChildSummaryResponse createParentLogin(Long studentId, CreateParentLoginRequest request) {
        Long tenantId = parentStudentLinkRepository.requireTenantId();
        Student student = studentRepository.getByIdForCurrentTenant(studentId);

        if (userRepository.existsByEmailAndTenantId(request.getEmail(), tenantId)) {
            throw new ConflictException("Email already exists: " + request.getEmail());
        }

        User user = new User();
        user.setTenantId(tenantId);
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setFirstName(request.getFirstName() != null ? request.getFirstName() : "Parent");
        user.setLastName(request.getLastName() != null ? request.getLastName() : student.getName());
        user.setRole(UserRole.PARENT);
        user.setStatus("ACTIVE");
        user = userRepository.save(user);

        if (!parentStudentLinkRepository.existsByTenantIdAndParentUserIdAndStudentId(
            tenantId, user.getId(), studentId)) {
            ParentStudentLink link = new ParentStudentLink();
            link.setParentUserId(user.getId());
            link.setStudentId(studentId);
            parentStudentLinkRepository.save(link);
        }

        String batchName = student.getBatchId() != null
            ? batchRepository.findByIdAndTenantId(student.getBatchId(), tenantId)
                .map(b -> b.getName()).orElse(null)
            : null;

        return ParentChildSummaryResponse.builder()
            .studentId(student.getId())
            .studentName(student.getName())
            .batchName(batchName)
            .build();
    }
}
