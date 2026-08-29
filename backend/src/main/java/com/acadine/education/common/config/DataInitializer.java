package com.acadine.education.common.config;

import com.acadine.education.user.entity.User;
import com.acadine.education.user.entity.UserRole;
import com.acadine.education.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        userRepository.findByEmail("superadmin@edvexa.com").ifPresentOrElse(
            user -> log.info("Super admin already exists"),
            () -> {
                User admin = new User();
                admin.setEmail("superadmin@edvexa.com");
                admin.setPasswordHash(passwordEncoder.encode("admin123"));
                admin.setFirstName("Super");
                admin.setLastName("Admin");
                admin.setRole(UserRole.SUPER_ADMIN);
                admin.setStatus("ACTIVE");
                userRepository.save(admin);
                log.info("Created super admin: superadmin@edvexa.com / admin123");
            }
        );
        userRepository.findByEmail("superadmin@edvanta.com").ifPresent(legacy -> {
            if (legacy.getRole() == UserRole.SUPER_ADMIN
                && userRepository.findByEmail("superadmin@edvexa.com").isEmpty()) {
                legacy.setEmail("superadmin@edvexa.com");
                userRepository.save(legacy);
                log.info("Migrated super admin email to superadmin@edvexa.com / admin123");
            }
        });
        // Legacy seed email from earlier builds
        userRepository.findByEmail("superadmin@acadine.com").ifPresent(user -> {
            if (user.getRole() == UserRole.SUPER_ADMIN) {
                log.info("Legacy super admin account still active: superadmin@acadine.com");
            }
        });
    }
}
