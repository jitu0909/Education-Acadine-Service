package com.acadine.education.auth;

import com.acadine.education.common.security.PortalProfileService;
import com.acadine.education.common.security.UserPrincipal;
import com.acadine.education.student.entity.Student;
import com.acadine.education.student.repository.StudentRepository;
import com.acadine.education.user.entity.User;
import com.acadine.education.user.entity.UserRole;
import com.acadine.education.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final PortalProfileService portalProfileService;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = resolveUser(email)
            .orElseThrow(() -> new UsernameNotFoundException("User not found: " + email));
        return toPrincipal(user);
    }

    public UserDetails loadUserById(Long id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new UsernameNotFoundException("User not found: " + id));
        return toPrincipal(user);
    }

    private Optional<User> resolveUser(String identifier) {
        String trimmed = identifier != null ? identifier.trim() : "";
        if (trimmed.isEmpty()) {
            return Optional.empty();
        }

        Optional<User> byEmail = userRepository.findByEmailIgnoreCase(trimmed);
        if (byEmail.isPresent()) {
            return byEmail;
        }

        String mobileDigits = trimmed.replaceAll("\\D", "");
        if (mobileDigits.length() < 10) {
            return Optional.empty();
        }

        String suffix = mobileDigits.length() > 10
            ? mobileDigits.substring(mobileDigits.length() - 10)
            : mobileDigits;

        List<Student> matches = studentRepository.findAllByStatusAndUserIdIsNotNull("ACTIVE")
            .stream()
            .filter(student -> student.getMobile() != null)
            .filter(student -> normalizeMobile(student.getMobile()).endsWith(suffix))
            .toList();
        if (matches.isEmpty()) {
            return Optional.empty();
        }
        if (matches.size() > 1) {
            throw new UsernameNotFoundException(
                "Multiple student accounts match this mobile. Sign in with your login email instead.");
        }

        Student student = matches.get(0);
        return userRepository.findById(student.getUserId())
            .filter(user -> user.getRole() == UserRole.STUDENT);
    }

    private static String normalizeMobile(String mobile) {
        return mobile.replaceAll("\\D", "");
    }

    private UserPrincipal toPrincipal(User user) {
        UserPrincipal base = UserPrincipal.builder()
            .id(user.getId())
            .email(user.getEmail())
            .password(user.getPasswordHash())
            .role(user.getRole())
            .tenantId(user.getTenantId())
            .firstName(user.getFirstName())
            .lastName(user.getLastName())
            .active("ACTIVE".equals(user.getStatus()))
            .build();
        return portalProfileService.enrich(base);
    }
}
