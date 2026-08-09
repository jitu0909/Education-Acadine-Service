package com.acadine.education.dashboard;

import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.course.repository.CourseRepository;
import com.acadine.education.dashboard.dto.AdminDashboardResponse;
import com.acadine.education.dashboard.dto.SuperAdminDashboardResponse;
import com.acadine.education.student.repository.StudentRepository;
import com.acadine.education.teacher.repository.TeacherRepository;
import com.acadine.education.tenant.repository.PlanRepository;
import com.acadine.education.tenant.repository.TenantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final CourseRepository courseRepository;
    private final BatchRepository batchRepository;
    private final TenantRepository tenantRepository;
    private final PlanRepository planRepository;

    public AdminDashboardResponse getAdminDashboard() {
        Long tenantId = studentRepository.requireTenantId();
        return AdminDashboardResponse.builder()
            .studentCount(studentRepository.countByTenantIdAndStatus(tenantId, "ACTIVE"))
            .teacherCount(teacherRepository.countByTenantIdAndStatus(tenantId, "ACTIVE"))
            .courseCount(courseRepository.countByTenantIdAndStatus(tenantId, "ACTIVE"))
            .batchCount(batchRepository.countByTenantIdAndStatus(tenantId, "ACTIVE"))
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
}
