package com.acadine.education.dashboard;

import com.acadine.education.attendance.entity.Attendance;
import com.acadine.education.attendance.repository.AttendanceRepository;
import com.acadine.education.batch.entity.Batch;
import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.batch.repository.BatchStudentRepository;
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

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final CourseRepository courseRepository;
    private final SubjectRepository subjectRepository;
    private final BatchRepository batchRepository;
    private final BatchStudentRepository batchStudentRepository;
    private final AttendanceRepository attendanceRepository;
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
        Long teacherId = principal.getTeacherId();
        List<Batch> batches = teacherId == null
            ? List.of()
            : batchRepository.findAllByTenantIdAndTeacherIdAndStatus(tenantId, teacherId, "ACTIVE");

        List<Long> batchIds = batches.stream().map(Batch::getId).toList();
        long studentCount = batchIds.isEmpty()
            ? 0
            : studentRepository.countByTenantIdAndBatchIdInAndStatus(tenantId, batchIds, "ACTIVE");

        LocalDate today = LocalDate.now();
        long todayPresentCount = 0;
        List<TeacherDashboardResponse.TeacherBatchSummary> summaries = batches.stream()
            .map(batch -> {
                long batchPresent = attendanceRepository
                    .findAllByTenantIdAndBatchIdAndDate(tenantId, batch.getId(), today)
                    .stream()
                    .filter(a -> "PRESENT".equals(a.getStatus()) || "LATE".equals(a.getStatus()))
                    .count();

                int batchStudentCount = (int) batchStudentRepository
                    .findAllByTenantIdAndBatchId(tenantId, batch.getId()).stream()
                    .filter(bs -> "ACTIVE".equals(bs.getStatus()))
                    .count();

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
        Long batchId = principal.getBatchId();

        if (batchId == null) {
            return StudentDashboardResponse.builder()
                .presentCount(0)
                .absentCount(0)
                .noticeCount(0)
                .pendingFeeCount(feeService.countPendingFeesForStudent(principal.getStudentId()))
                .pendingFeeBalance(feeService.pendingBalanceForStudent(principal.getStudentId()))
                .recentNotices(List.of())
                .build();
        }

        Batch batch = batchRepository.findByIdAndTenantId(batchId, tenantId).orElse(null);
        String batchName = batch != null ? batch.getName() : null;
        String courseName = null;
        String courseDescription = null;
        List<StudentDashboardResponse.SubjectSummary> subjects = List.of();
        String teacherName = null;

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
            if (batch.getTeacherId() != null) {
                teacherName = teacherRepository.findByIdAndTenantId(batch.getTeacherId(), tenantId)
                    .map(Teacher::getName)
                    .orElse(null);
            }
        }

        LocalDate from = LocalDate.now().minusDays(30);
        LocalDate to = LocalDate.now();
        List<Attendance> attendance = principal.getStudentId() == null
            ? List.of()
            : attendanceRepository.findAllByTenantIdAndStudentIdAndDateBetweenOrderByDateDesc(
                tenantId, principal.getStudentId(), from, to);

        long presentCount = attendance.stream()
            .filter(a -> "PRESENT".equals(a.getStatus()) || "LATE".equals(a.getStatus()))
            .count();
        long absentCount = attendance.stream()
            .filter(a -> "ABSENT".equals(a.getStatus()))
            .count();

        List<Notice> notices = noticeRepository.findAllByTenantIdAndStatusOrderByPublishedAtDesc(
                tenantId, "PUBLISHED")
            .stream()
            .filter(n -> n.getBatchId() == null || n.getBatchId().equals(batchId))
            .toList();

        List<StudentDashboardResponse.RecentNoticeSummary> recentNotices = notices.stream()
            .limit(5)
            .map(n -> StudentDashboardResponse.RecentNoticeSummary.builder()
                .id(n.getId())
                .title(n.getTitle())
                .publishedAt(n.getPublishedAt() != null ? n.getPublishedAt().toString() : null)
                .build())
            .toList();

        return StudentDashboardResponse.builder()
            .batchId(batchId)
            .batchName(batchName)
            .courseName(courseName)
            .courseDescription(courseDescription)
            .teacherName(teacherName)
            .subjects(subjects)
            .presentCount(presentCount)
            .absentCount(absentCount)
            .noticeCount(notices.size())
            .pendingFeeCount(feeService.countPendingFeesForStudent(principal.getStudentId()))
            .pendingFeeBalance(feeService.pendingBalanceForStudent(principal.getStudentId()))
            .recentNotices(recentNotices)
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
}
