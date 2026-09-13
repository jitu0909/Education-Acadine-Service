package com.acadine.education.dashboard;

import com.acadine.education.assessment.entity.Exam;
import com.acadine.education.assessment.repository.ExamRepository;
import com.acadine.education.assessment.repository.ExamResultRepository;
import com.acadine.education.attendance.entity.Attendance;
import com.acadine.education.attendance.repository.AttendanceRepository;
import com.acadine.education.batch.BatchEnrollmentService;
import com.acadine.education.batch.entity.Batch;
import com.acadine.education.batch.entity.BatchStudent;
import com.acadine.education.batch.entity.BatchSubjectTeacher;
import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.batch.repository.BatchStudentRepository;
import com.acadine.education.batch.repository.BatchSubjectTeacherRepository;
import com.acadine.education.common.security.BatchAccessService;
import com.acadine.education.common.security.UserPrincipal;
import com.acadine.education.course.entity.Course;
import com.acadine.education.course.repository.CourseRepository;
import com.acadine.education.dashboard.dto.AdminDashboardResponse;
import com.acadine.education.dashboard.dto.StudentDashboardResponse;
import com.acadine.education.dashboard.dto.SuperAdminDashboardResponse;
import com.acadine.education.dashboard.dto.TeacherDashboardResponse;
import com.acadine.education.fee.FeeService;
import com.acadine.education.notice.entity.Notice;
import com.acadine.education.notice.repository.NoticeRepository;
import com.acadine.education.student.repository.StudentRepository;
import com.acadine.education.teacher.entity.Teacher;
import com.acadine.education.teacher.repository.TeacherRepository;
import com.acadine.education.subject.entity.Subject;
import com.acadine.education.subject.repository.SubjectRepository;
import com.acadine.education.tenant.repository.PlanRepository;
import com.acadine.education.tenant.repository.TenantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final CourseRepository courseRepository;
    private final SubjectRepository subjectRepository;
    private final BatchRepository batchRepository;
    private final BatchStudentRepository batchStudentRepository;
    private final BatchSubjectTeacherRepository batchSubjectTeacherRepository;
    private final BatchEnrollmentService batchEnrollmentService;
    private final BatchAccessService batchAccessService;
    private final AttendanceRepository attendanceRepository;
    private final ExamRepository examRepository;
    private final ExamResultRepository examResultRepository;
    private final NoticeRepository noticeRepository;
    private final TenantRepository tenantRepository;
    private final PlanRepository planRepository;
    private final FeeService feeService;

    public AdminDashboardResponse getAdminDashboard() {
        Long tenantId = studentRepository.requireTenantId();
        com.acadine.education.fee.dto.FeeSummaryResponse feeSummary = feeService.feeSummary();
        return AdminDashboardResponse.builder()
            .studentCount(studentRepository.countByTenantIdAndStatus(tenantId, "ACTIVE"))
            .teacherCount(teacherRepository.countByTenantIdAndStatus(tenantId, "ACTIVE"))
            .courseCount(courseRepository.countByTenantIdAndStatus(tenantId, "ACTIVE"))
            .batchCount(batchRepository.countByTenantIdAndStatus(tenantId, "ACTIVE"))
            .pendingFeeCount(feeService.countPendingFees())
            .pendingFeeAmount(feeService.totalPendingBalance())
            .feeAlertMessage(feeSummary.getAlertMessage())
            .overdueFeeCount(feeSummary.getOverdueCount())
            .dueSoonFeeCount(feeSummary.getDueSoonCount())
            .build();
    }

    public TeacherDashboardResponse getTeacherDashboard(UserPrincipal principal) {
        Long tenantId = studentRepository.requireTenantId();
        List<Long> batchIds = batchAccessService.teacherBatchIds(principal);
        List<Batch> batches = batchIds.stream()
            .map(batchId -> batchRepository.findByIdAndTenantId(batchId, tenantId))
            .flatMap(java.util.Optional::stream)
            .filter(batch -> "ACTIVE".equals(batch.getStatus()))
            .toList();

        long studentCount = batchIds.stream()
            .flatMap(batchId -> batchEnrollmentService.activeStudentIdsInBatch(tenantId, batchId).stream())
            .distinct()
            .count();

        LocalDate today = LocalDate.now();
        long todayPresentCount = 0;
        List<TeacherDashboardResponse.TeacherBatchSummary> summaries = batches.stream()
            .map(batch -> {
                long batchPresent = attendanceRepository
                    .findAllByTenantIdAndBatchIdAndDate(tenantId, batch.getId(), today)
                    .stream()
                    .filter(a -> "PRESENT".equals(a.getStatus()))
                    .count();

                int batchStudentCount = batchEnrollmentService.countActiveStudentsInBatch(
                    tenantId, batch.getId());

                String courseName = courseRepository.findByIdAndTenantId(batch.getCourseId(), tenantId)
                    .map(Course::getName)
                    .orElse(null);
                String courseDescription = courseRepository.findByIdAndTenantId(batch.getCourseId(), tenantId)
                    .map(Course::getDescription)
                    .orElse(null);

                return TeacherDashboardResponse.TeacherBatchSummary.builder()
                    .id(batch.getId())
                    .name(batch.getName())
                    .courseName(courseName)
                    .courseDescription(courseDescription)
                    .studentCount(batchStudentCount)
                    .todayPresentCount(batchPresent)
                    .build();
            })
            .toList();

        todayPresentCount = summaries.stream()
            .mapToLong(TeacherDashboardResponse.TeacherBatchSummary::getTodayPresentCount)
            .sum();

        return TeacherDashboardResponse.builder()
            .batchCount(batches.size())
            .studentCount(studentCount)
            .todayPresentCount(todayPresentCount)
            .batches(summaries)
            .build();
    }

    public StudentDashboardResponse getStudentDashboard(UserPrincipal principal) {
        Long tenantId = studentRepository.requireTenantId();
        Long studentId = principal.getStudentId();
        Long primaryBatchId = principal.getBatchId();

        List<StudentDashboardResponse.EnrolledBatchSummary> enrolledBatches =
            buildEnrolledBatchSummaries(tenantId, studentId, primaryBatchId);

        if (primaryBatchId == null && !enrolledBatches.isEmpty()) {
            primaryBatchId = enrolledBatches.stream()
                .filter(StudentDashboardResponse.EnrolledBatchSummary::isPrimary)
                .map(StudentDashboardResponse.EnrolledBatchSummary::getId)
                .findFirst()
                .orElse(enrolledBatches.get(0).getId());
        }

        if (primaryBatchId == null) {
            return StudentDashboardResponse.builder()
                .presentCount(0)
                .absentCount(0)
                .lateCount(0)
                .classmateCount(0)
                .noticeCount(0)
                .batches(enrolledBatches)
                .pendingFeeCount(feeService.countPendingFeesForStudent(studentId))
                .pendingFeeBalance(feeService.pendingBalanceForStudent(studentId))
                .recentNotices(List.of())
                .upcomingExams(List.of())
                .build();
        }

        Batch batch = batchRepository.findByIdAndTenantId(primaryBatchId, tenantId).orElse(null);
        String batchName = batch != null ? batch.getName() : null;
        String courseName = null;
        String courseDescription = null;
        List<StudentDashboardResponse.SubjectSummary> subjects = List.of();
        String teacherName = null;
        String teacherEmail = null;
        String teacherMobile = null;

        if (batch != null) {
            Course course = courseRepository.findByIdAndTenantId(batch.getCourseId(), tenantId).orElse(null);
            if (course != null) {
                courseName = course.getName();
                courseDescription = course.getDescription();
                subjects = subjectRepository.findAllByTenantIdAndCourseId(tenantId, course.getId()).stream()
                    .filter(s -> "ACTIVE".equals(s.getStatus()))
                    .map(this::toSubjectSummary)
                    .toList();
            }
            TeacherContact contact = resolveBatchTeacherContact(tenantId, batch.getId());
            teacherName = contact.names();
            teacherEmail = contact.email();
            teacherMobile = contact.mobile();
        }

        List<Long> enrolledBatchIds = enrolledBatches.stream()
            .map(StudentDashboardResponse.EnrolledBatchSummary::getId)
            .toList();

        LocalDate from = LocalDate.now().minusDays(30);
        LocalDate to = LocalDate.now();
        List<Attendance> attendance = studentId == null
            ? List.of()
            : attendanceRepository.findAllByTenantIdAndStudentIdAndDateBetweenOrderByDateDesc(
                tenantId, studentId, from, to);

        long presentCount = attendance.stream()
            .filter(a -> "PRESENT".equals(a.getStatus()))
            .count();
        long absentCount = attendance.stream()
            .filter(a -> "ABSENT".equals(a.getStatus()))
            .count();
        long lateCount = attendance.stream()
            .filter(a -> "LATE".equals(a.getStatus()))
            .count();

        int batchStudents = studentRepository
            .findAllByTenantIdAndBatchIdAndStatus(tenantId, primaryBatchId, "ACTIVE")
            .size();
        long classmateCount = Math.max(0, batchStudents - 1);

        List<Notice> notices = noticeRepository.findAllByTenantIdAndStatusOrderByPublishedAtDesc(
                tenantId, "PUBLISHED")
            .stream()
            .filter(n -> n.getBatchId() == null || enrolledBatchIds.contains(n.getBatchId()))
            .toList();

        List<StudentDashboardResponse.RecentNoticeSummary> recentNotices = notices.stream()
            .limit(5)
            .map(n -> StudentDashboardResponse.RecentNoticeSummary.builder()
                .id(n.getId())
                .title(n.getTitle())
                .publishedAt(n.getPublishedAt() != null ? n.getPublishedAt().toString() : null)
                .build())
            .toList();

        List<StudentDashboardResponse.UpcomingExamSummary> upcomingExams =
            buildUpcomingExams(tenantId, studentId, enrolledBatchIds);

        return StudentDashboardResponse.builder()
            .batchId(primaryBatchId)
            .batchName(batchName)
            .courseName(courseName)
            .courseDescription(courseDescription)
            .teacherName(teacherName)
            .teacherEmail(teacherEmail)
            .teacherMobile(teacherMobile)
            .subjects(subjects)
            .batches(enrolledBatches)
            .presentCount(presentCount)
            .absentCount(absentCount)
            .lateCount(lateCount)
            .classmateCount(classmateCount)
            .noticeCount(notices.size())
            .pendingFeeCount(feeService.countPendingFeesForStudent(studentId))
            .pendingFeeBalance(feeService.pendingBalanceForStudent(studentId))
            .recentNotices(recentNotices)
            .upcomingExams(upcomingExams)
            .build();
    }

    public SuperAdminDashboardResponse getSuperAdminDashboard() {
        long total = tenantRepository.count();
        long active = tenantRepository.findAll().stream()
            .filter(t -> "ACTIVE".equals(t.getStatus()))
            .count();
        return SuperAdminDashboardResponse.builder()
            .tenantCount(total)
            .activeTenantCount(active)
            .planCount(planRepository.count())
            .build();
    }

    private StudentDashboardResponse.SubjectSummary toSubjectSummary(Subject subject) {
        return StudentDashboardResponse.SubjectSummary.builder()
            .id(subject.getId())
            .name(subject.getName())
            .description(subject.getDescription())
            .build();
    }

    private StudentDashboardResponse.EnrolledBatchSummary toEnrolledBatchSummary(
            Long batchId, Long tenantId, boolean primary) {
        Batch batch = batchRepository.findByIdAndTenantId(batchId, tenantId).orElse(null);
        if (batch == null) {
            return StudentDashboardResponse.EnrolledBatchSummary.builder()
                .id(batchId)
                .primary(primary)
                .build();
        }
        String courseName = courseRepository.findByIdAndTenantId(batch.getCourseId(), tenantId)
            .map(Course::getName)
            .orElse(null);
        String teacherName = resolveBatchTeacherContact(tenantId, batch.getId()).names();
        return StudentDashboardResponse.EnrolledBatchSummary.builder()
            .id(batch.getId())
            .name(batch.getName())
            .courseName(courseName)
            .teacherName(teacherName)
            .primary(primary)
            .build();
    }

    private List<StudentDashboardResponse.UpcomingExamSummary> buildUpcomingExams(
            Long tenantId, Long studentId, List<Long> batchIds) {
        if (studentId == null || batchIds.isEmpty()) {
            return List.of();
        }

        Instant now = Instant.now();
        Set<Long> batchIdSet = new HashSet<>(batchIds);

        return examRepository.findAllByTenantIdOrderByCreatedAtDesc(tenantId).stream()
            .filter(e -> "PUBLISHED".equals(e.getStatus()))
            .filter(e -> batchIdSet.contains(e.getBatchId()))
            .filter(e -> isUpcomingForStudent(tenantId, studentId, e, now))
            .sorted((a, b) -> {
                if (a.getScheduledAt() == null && b.getScheduledAt() == null) {
                    return b.getCreatedAt().compareTo(a.getCreatedAt());
                }
                if (a.getScheduledAt() == null) return 1;
                if (b.getScheduledAt() == null) return -1;
                return a.getScheduledAt().compareTo(b.getScheduledAt());
            })
            .limit(5)
            .map(e -> StudentDashboardResponse.UpcomingExamSummary.builder()
                .id(e.getId())
                .title(e.getTitle())
                .topic(e.getTopic())
                .batchName(batchRepository.findByIdAndTenantId(e.getBatchId(), tenantId)
                    .map(Batch::getName)
                    .orElse(null))
                .scheduledAt(e.getScheduledAt())
                .maxMarks(e.getMaxMarks())
                .build())
            .toList();
    }

    private boolean isUpcomingForStudent(Long tenantId, Long studentId, Exam exam, Instant now) {
        if (examResultRepository.findByTenantIdAndTestIdAndStudentId(tenantId, exam.getId(), studentId)
                .filter(r -> "PUBLISHED".equals(r.getStatus()))
                .isPresent()) {
            return false;
        }
        if (exam.getScheduledAt() != null) {
            return exam.getScheduledAt().isAfter(now);
        }
        return examResultRepository.countByTenantIdAndTestId(tenantId, exam.getId()) == 0;
    }

    private List<StudentDashboardResponse.EnrolledBatchSummary> buildEnrolledBatchSummaries(
            Long tenantId, Long studentId, Long primaryBatchId) {
        if (studentId == null) {
            return List.of();
        }

        List<Long> batchIds = batchStudentRepository
            .findAllByTenantIdAndStudentIdAndStatus(tenantId, studentId, "ACTIVE")
            .stream()
            .map(BatchStudent::getBatchId)
            .distinct()
            .toList();

        List<Long> orderedIds = new ArrayList<>(batchIds);
        if (primaryBatchId != null && !orderedIds.contains(primaryBatchId)) {
            orderedIds.add(0, primaryBatchId);
        } else if (primaryBatchId != null) {
            orderedIds.remove(primaryBatchId);
            orderedIds.add(0, primaryBatchId);
        } else if (orderedIds.isEmpty()) {
            return List.of();
        }

        Long effectivePrimary = primaryBatchId != null ? primaryBatchId : orderedIds.get(0);
        return orderedIds.stream()
            .map(id -> toEnrolledBatchSummary(id, tenantId, id.equals(effectivePrimary)))
            .toList();
    }

    private TeacherContact resolveBatchTeacherContact(Long tenantId, Long batchId) {
        Set<Long> seenTeacherIds = new LinkedHashSet<>();
        List<String> names = new ArrayList<>();
        String email = null;
        String mobile = null;

        for (BatchSubjectTeacher assignment : batchSubjectTeacherRepository
                .findAllByTenantIdAndBatchIdAndStatus(tenantId, batchId, "ACTIVE")) {
            if (assignment.getTeacherId() == null || !seenTeacherIds.add(assignment.getTeacherId())) {
                continue;
            }
            Teacher teacher = teacherRepository.findByIdAndTenantId(assignment.getTeacherId(), tenantId)
                .orElse(null);
            if (teacher == null) {
                continue;
            }
            names.add(teacher.getName());
            if (email == null && teacher.getEmail() != null && !teacher.getEmail().isBlank()) {
                email = teacher.getEmail();
            }
            if (mobile == null && teacher.getMobile() != null && !teacher.getMobile().isBlank()) {
                mobile = teacher.getMobile();
            }
        }

        String joinedNames = names.isEmpty() ? null : String.join(", ", names);
        return new TeacherContact(joinedNames, email, mobile);
    }

    private record TeacherContact(String names, String email, String mobile) {}
}
