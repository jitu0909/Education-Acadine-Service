package com.acadine.education.teacher;

import com.acadine.education.common.exception.ConflictException;
import com.acadine.education.imports.SpreadsheetExporter;
import com.acadine.education.teacher.dto.CreateTeacherRequest;
import com.acadine.education.teacher.dto.TeacherResponse;
import com.acadine.education.teacher.entity.Teacher;
import com.acadine.education.teacher.repository.TeacherRepository;
import com.acadine.education.user.entity.User;
import com.acadine.education.user.entity.UserRole;
import com.acadine.education.user.repository.RefreshTokenRepository;
import com.acadine.education.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class TeacherService {

    private final TeacherRepository teacherRepository;
    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;

    public List<TeacherResponse> list(String search, String status) {
        return teacherRepository.findAllForCurrentTenant().stream()
            .filter(teacher -> matchesStatus(teacher, status))
            .filter(teacher -> matchesTeacherSearch(teacher, search))
            .sorted(Comparator
                .comparing((Teacher teacher) -> "ACTIVE".equals(teacher.getStatus()) ? 0 : 1)
                .thenComparing(
                    teacher -> teacher.getName() != null ? teacher.getName().toLowerCase(Locale.ROOT) : "",
                    Comparator.naturalOrder()))
            .map(this::toResponse)
            .toList();
    }

    public byte[] exportTeachers(String search, String status) throws IOException {
        return SpreadsheetExporter.exportTeachers(list(search, status));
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

        if (request.isCreateLogin()) {
            if (request.getEmail() == null || request.getEmail().isBlank()) {
                throw new ConflictException("Email is required when creating teacher login");
            }
            if (teacher.getUserId() != null) {
                User user = userRepository.findById(teacher.getUserId()).orElseThrow();
                if (!request.getEmail().equalsIgnoreCase(user.getEmail())
                    && userRepository.existsByEmailAndTenantId(request.getEmail(), tenantId)) {
                    throw new ConflictException("Email already exists: " + request.getEmail());
                }
                user.setEmail(request.getEmail());
                if (request.getPassword() != null && !request.getPassword().isBlank()) {
                    user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
                }
                if ("ACTIVE".equals(teacher.getStatus())) {
                    user.setStatus("ACTIVE");
                }
                userRepository.save(user);
            } else {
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
        } else if (teacher.getUserId() != null && request.getPassword() != null
            && !request.getPassword().isBlank()) {
            User user = userRepository.findById(teacher.getUserId()).orElseThrow();
            user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
            userRepository.save(user);
        }

        return toResponse(teacherRepository.save(teacher));
    }

    @Transactional
    public void deactivate(Long id) {
        Teacher teacher = teacherRepository.getByIdForCurrentTenant(id);
        if ("INACTIVE".equals(teacher.getStatus())) {
            throw new IllegalArgumentException("Teacher is already deactivated");
        }
        teacher.setStatus("INACTIVE");
        teacherRepository.save(teacher);
        deactivateLinkedUser(teacher.getUserId());
    }

    @Transactional
    public void activate(Long id) {
        Teacher teacher = teacherRepository.getByIdForCurrentTenant(id);
        if ("ACTIVE".equals(teacher.getStatus())) {
            throw new IllegalArgumentException("Teacher is already active");
        }
        teacher.setStatus("ACTIVE");
        teacherRepository.save(teacher);
        activateLinkedUser(teacher.getUserId());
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
            user.setStatus("ACTIVE");
            userRepository.save(user);
        });
    }

    private boolean matchesStatus(Teacher teacher, String status) {
        if (status == null || status.isBlank() || "ALL".equalsIgnoreCase(status)) {
            return true;
        }
        return status.equalsIgnoreCase(teacher.getStatus());
    }

    private boolean matchesTeacherSearch(Teacher teacher, String search) {
        if (search == null || search.isBlank()) {
            return true;
        }
        String term = search.trim().toLowerCase(Locale.ROOT);
        String digits = search.replaceAll("\\D", "");
        if (teacher.getName() != null && teacher.getName().toLowerCase(Locale.ROOT).contains(term)) {
            return true;
        }
        if (teacher.getEmail() != null && teacher.getEmail().toLowerCase(Locale.ROOT).contains(term)) {
            return true;
        }
        if (teacher.getQualification() != null
            && teacher.getQualification().toLowerCase(Locale.ROOT).contains(term)) {
            return true;
        }
        return matchesPhone(teacher.getMobile(), search, digits);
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

    private TeacherResponse toResponse(Teacher teacher) {
        String loginEmail = null;
        if (teacher.getUserId() != null) {
            loginEmail = userRepository.findById(teacher.getUserId()).map(User::getEmail).orElse(null);
        }
        return TeacherResponse.builder()
            .id(teacher.getId())
            .name(teacher.getName())
            .email(teacher.getEmail())
            .mobile(teacher.getMobile())
            .qualification(teacher.getQualification())
            .status(teacher.getStatus())
            .createdAt(teacher.getCreatedAt())
            .loginEmail(loginEmail)
            .hasLogin(teacher.getUserId() != null)
            .build();
    }
}
