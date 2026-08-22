package com.acadine.education.common.security;

import com.acadine.education.student.entity.Student;
import com.acadine.education.student.repository.StudentRepository;
import com.acadine.education.teacher.entity.Teacher;
import com.acadine.education.teacher.repository.TeacherRepository;
import com.acadine.education.user.entity.UserRole;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class PortalProfileService {

    private final TeacherRepository teacherRepository;
    private final StudentRepository studentRepository;

    public PortalProfile resolve(Long userId, UserRole role, Long tenantId) {
        if (tenantId == null) {
            return PortalProfile.builder().build();
        }
        Long teacherId = null;
        Long studentId = null;
        Long batchId = null;

        if (role == UserRole.TEACHER) {
            teacherId = teacherRepository.findByTenantIdAndUserIdAndStatus(tenantId, userId, "ACTIVE")
                .map(Teacher::getId)
                .orElse(null);
        }
        if (role == UserRole.STUDENT) {
            Student student = studentRepository.findByTenantIdAndUserIdAndStatus(tenantId, userId, "ACTIVE")
                .orElse(null);
            if (student != null) {
                studentId = student.getId();
                batchId = student.getBatchId();
            }
        }

        return PortalProfile.builder()
            .teacherId(teacherId)
            .studentId(studentId)
            .batchId(batchId)
            .build();
    }

    public UserPrincipal enrich(UserPrincipal base) {
        PortalProfile profile = resolve(base.getId(), base.getRole(), base.getTenantId());
        return UserPrincipal.builder()
            .id(base.getId())
            .email(base.getEmail())
            .password(base.getPassword())
            .role(base.getRole())
            .tenantId(base.getTenantId())
            .firstName(base.getFirstName())
            .lastName(base.getLastName())
            .teacherId(profile.getTeacherId())
            .studentId(profile.getStudentId())
            .batchId(profile.getBatchId())
            .build();
    }
}
