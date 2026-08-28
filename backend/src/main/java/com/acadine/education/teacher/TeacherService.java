package com.acadine.education.teacher;

import com.acadine.education.common.exception.ConflictException;
import com.acadine.education.teacher.dto.CreateTeacherRequest;
import com.acadine.education.teacher.dto.TeacherResponse;
import com.acadine.education.teacher.entity.Teacher;
import com.acadine.education.teacher.repository.TeacherRepository;
import com.acadine.education.user.entity.User;
import com.acadine.education.user.entity.UserRole;
import com.acadine.education.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TeacherService {

    private final TeacherRepository teacherRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public List<TeacherResponse> list() {
        return teacherRepository.findAllForCurrentTenant().stream()
            .filter(t -> "ACTIVE".equals(t.getStatus()))
            .map(this::toResponse)
            .toList();
    }

    public TeacherResponse getById(Long id) {
        return toResponse(teacherRepository.getByIdForCurrentTenant(id));
    }

    @Transactional
    public TeacherResponse create(CreateTeacherRequest request) {
        Long tenantId = teacherRepository.requireTenantId();
        Teacher teacher = new Teacher();
        teacher.setName(request.getName());
        teacher.setEmail(request.getEmail());
        teacher.setMobile(request.getMobile());
        teacher.setQualification(request.getQualification());
        teacher.setStatus("ACTIVE");

        if (request.isCreateLogin() && request.getEmail() != null) {
            if (userRepository.existsByEmailAndTenantId(request.getEmail(), tenantId)) {
                throw new ConflictException("Email already exists: " + request.getEmail());
            }
            User user = new User();
            user.setTenantId(tenantId);
            user.setEmail(request.getEmail());
            user.setPasswordHash(passwordEncoder.encode(
                request.getPassword() != null ? request.getPassword() : "teacher123"));
            user.setFirstName(request.getName());
            user.setRole(UserRole.TEACHER);
            user.setStatus("ACTIVE");
            user = userRepository.save(user);
            teacher.setUserId(user.getId());
        }

        return toResponse(teacherRepository.save(teacher));
    }

    @Transactional
    public TeacherResponse update(Long id, CreateTeacherRequest request) {
        Long tenantId = teacherRepository.requireTenantId();
        Teacher teacher = teacherRepository.getByIdForCurrentTenant(id);
        teacher.setName(request.getName());
        teacher.setEmail(request.getEmail());
        teacher.setMobile(request.getMobile());
        teacher.setQualification(request.getQualification());
        teacher.setStatus("ACTIVE");

        if (teacher.getUserId() != null && request.getEmail() != null && !request.getEmail().isBlank()) {
            userRepository.findById(teacher.getUserId()).ifPresent(user -> {
                if (!request.getEmail().equalsIgnoreCase(user.getEmail())) {
                    if (userRepository.existsByEmailAndTenantId(request.getEmail(), tenantId)) {
                        throw new ConflictException("Email already exists: " + request.getEmail());
                    }
                    user.setEmail(request.getEmail());
                    userRepository.save(user);
                }
            });
        }

        return toResponse(teacherRepository.save(teacher));
    }

    @Transactional
    public void delete(Long id) {
        Teacher teacher = teacherRepository.getByIdForCurrentTenant(id);
        teacher.setStatus("INACTIVE");
        teacherRepository.save(teacher);
    }

    private TeacherResponse toResponse(Teacher teacher) {
        return TeacherResponse.builder()
            .id(teacher.getId())
            .name(teacher.getName())
            .email(teacher.getEmail())
            .mobile(teacher.getMobile())
            .qualification(teacher.getQualification())
            .status(teacher.getStatus())
            .createdAt(teacher.getCreatedAt())
            .build();
    }
}
