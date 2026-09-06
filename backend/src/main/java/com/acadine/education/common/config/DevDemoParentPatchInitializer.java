package com.acadine.education.common.config;

import com.acadine.education.common.context.TenantContext;
import com.acadine.education.notification.entity.TenantNotificationSettings;
import com.acadine.education.notification.repository.TenantNotificationSettingsRepository;
import com.acadine.education.parent.entity.ParentStudentLink;
import com.acadine.education.parent.repository.ParentStudentLinkRepository;
import com.acadine.education.student.repository.StudentRepository;
import com.acadine.education.tenant.repository.TenantRepository;
import com.acadine.education.user.entity.User;
import com.acadine.education.user.entity.UserRole;
import com.acadine.education.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Ensures demo parent account exists even when demo tenant was seeded before parent support.
 */
@Component
@Profile("h2")
@Order(3)
@RequiredArgsConstructor
@Slf4j
public class DevDemoParentPatchInitializer implements CommandLineRunner {

    private static final String DEMO_CODE = "EDVEXA-DEMO";
    private static final String PARENT_EMAIL = "parent@edvexa.com";

    private final TenantRepository tenantRepository;
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final ParentStudentLinkRepository parentStudentLinkRepository;
    private final TenantNotificationSettingsRepository notificationSettingsRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        tenantRepository.findByCode(DEMO_CODE).ifPresent(tenant -> {
            if (userRepository.findByEmailAndTenantId(PARENT_EMAIL, tenant.getId()).isPresent()) {
                return;
            }
            TenantContext.setTenantId(tenant.getId());
            try {
                var students = studentRepository.findAllByTenantIdAndStatus(tenant.getId(), "ACTIVE");
                if (students.isEmpty()) {
                    return;
                }
                Long studentId = students.get(0).getId();

                User parent = new User();
                parent.setTenantId(tenant.getId());
                parent.setEmail(PARENT_EMAIL);
                parent.setPasswordHash(passwordEncoder.encode("parent123"));
                parent.setFirstName("Priya");
                parent.setLastName("Patel");
                parent.setRole(UserRole.PARENT);
                parent.setStatus("ACTIVE");
                parent = userRepository.save(parent);

                ParentStudentLink link = new ParentStudentLink();
                link.setParentUserId(parent.getId());
                link.setStudentId(studentId);
                parentStudentLinkRepository.save(link);

                if (!notificationSettingsRepository.findById(tenant.getId()).isPresent()) {
                    TenantNotificationSettings settings = new TenantNotificationSettings();
                    settings.setTenantId(tenant.getId());
                    settings.setSmsEnabled(true);
                    settings.setAbsentSmsEnabled(true);
                    settings.setEmailEnabled(true);
                    settings.setResultNotificationsEnabled(true);
                    notificationSettingsRepository.save(settings);
                }

                log.info("Demo parent account patched: {} / parent123", PARENT_EMAIL);
            } finally {
                TenantContext.clear();
            }
        });
    }
}
