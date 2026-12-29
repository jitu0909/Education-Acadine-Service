package com.acadine.education.auth;

import com.acadine.education.auth.dto.AuthResponse;
import com.acadine.education.auth.dto.ForgotPasswordRequest;
import com.acadine.education.auth.dto.LoginRequest;
import com.acadine.education.auth.dto.MessageResponse;
import com.acadine.education.auth.dto.ResetPasswordRequest;
import com.acadine.education.auth.dto.UpdateProfileRequest;
import com.acadine.education.common.exception.ConflictException;
import com.acadine.education.common.exception.InstituteInactiveException;
import com.acadine.education.common.security.UserPrincipal;
import com.acadine.education.notification.EmailProvider;
import com.acadine.education.notification.NotificationEmailTemplates;
import com.acadine.education.tenant.entity.Tenant;
import com.acadine.education.tenant.repository.TenantRepository;
import com.acadine.education.user.entity.RefreshToken;
import com.acadine.education.user.entity.User;
import com.acadine.education.user.repository.RefreshTokenRepository;
import com.acadine.education.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.HexFormat;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private static final String FORGOT_PASSWORD_MESSAGE =
        "If an account exists for this email, you will receive password reset instructions shortly.";

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserRepository userRepository;
    private final TenantRepository tenantRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailProvider emailProvider;

    @Value("${app.public-base-url:http://localhost:3000}")
    private String publicBaseUrl;

    @Transactional
    public AuthResponse login(LoginRequest request) {
        String email = request.getEmail() != null ? request.getEmail().trim() : "";
        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(email, request.getPassword()));

        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        User user = userRepository.findById(principal.getId()).orElseThrow();

        assertTenantAllowsLogin(user.getTenantId());

        user.setLastLoginAt(Instant.now());
        userRepository.save(user);

        String accessToken = jwtTokenProvider.generateAccessToken(
            user.getId(), user.getEmail(), user.getRole().name(), user.getTenantId());
        String refreshToken = jwtTokenProvider.generateRefreshToken(user.getId(), user.getEmail());

        saveRefreshToken(user.getId(), refreshToken);

        String tenantName = null;
        if (user.getTenantId() != null) {
            tenantName = tenantRepository.findById(user.getTenantId())
                .map(Tenant::getName)
                .orElse(null);
        }

        return AuthResponse.builder()
            .accessToken(accessToken)
            .refreshToken(refreshToken)
            .expiresIn(3600)
            .user(toUserInfo(principal, tenantName))
            .build();
    }

    @Transactional
    public MessageResponse forgotPassword(ForgotPasswordRequest request) {
        userRepository.findByEmail(request.getEmail().trim())
            .filter(user -> "ACTIVE".equalsIgnoreCase(user.getStatus()))
            .ifPresent(this::sendPasswordResetEmail);

        return MessageResponse.builder().message(FORGOT_PASSWORD_MESSAGE).build();
    }

    @Transactional
    public MessageResponse resetPassword(ResetPasswordRequest request) {
        String token = request.getToken().trim();
        if (!jwtTokenProvider.validateToken(token) || !jwtTokenProvider.isPasswordResetToken(token)) {
            throw new IllegalArgumentException("This reset link is invalid or has expired.");
        }

        Long userId = jwtTokenProvider.getUserId(token);
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new IllegalArgumentException("This reset link is invalid or has expired."));

        if (!"ACTIVE".equalsIgnoreCase(user.getStatus())) {
            throw new IllegalArgumentException("This account is not active.");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        userRepository.save(user);
        refreshTokenRepository.deleteByUserId(userId);

        return MessageResponse.builder()
            .message("Your password has been updated. You can sign in with your new password.")
            .build();
    }

    public AuthResponse.UserInfo getCurrentUser(UserPrincipal principal) {
        String tenantName = null;
        if (principal.getTenantId() != null) {
            tenantName = tenantRepository.findById(principal.getTenantId())
                .map(Tenant::getName)
                .orElse(null);
        }

        return toUserInfo(principal, tenantName);
    }

    @Transactional
    public AuthResponse.UserInfo updateProfile(UserPrincipal principal, UpdateProfileRequest request) {
        User user = userRepository.findById(principal.getId()).orElseThrow();
        if (request.getFirstName() != null && !request.getFirstName().isBlank()) {
            user.setFirstName(request.getFirstName().trim());
        }
        if (request.getLastName() != null) {
            user.setLastName(request.getLastName().trim());
        }
        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            String normalizedEmail = request.getEmail().trim().toLowerCase();
            if (!normalizedEmail.equalsIgnoreCase(user.getEmail())
                && user.getTenantId() != null
                && userRepository.existsByEmailIgnoreCaseAndTenantId(normalizedEmail, user.getTenantId())) {
                throw new ConflictException("Email already exists: " + request.getEmail().trim());
            }
            user.setEmail(normalizedEmail);
        }
        if (request.getNewPassword() != null && !request.getNewPassword().isBlank()) {
            if (request.getCurrentPassword() == null
                || !passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
                throw new IllegalArgumentException("Current password is incorrect");
            }
            if (request.getNewPassword().length() < 6) {
                throw new IllegalArgumentException("New password must be at least 6 characters");
            }
            user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
            refreshTokenRepository.deleteByUserId(user.getId());
        }
        userRepository.save(user);
        return toUserInfo(user, principal, tenantNameFor(user));
    }

    private void assertTenantAllowsLogin(Long tenantId) {
        if (tenantId == null) {
            return; // Super Admin has no tenant
        }
        Tenant tenant = tenantRepository.findById(tenantId)
            .orElseThrow(InstituteInactiveException::new);
        if (!"ACTIVE".equalsIgnoreCase(tenant.getStatus())) {
            throw new InstituteInactiveException();
        }
    }

    private String tenantNameFor(User user) {
        if (user.getTenantId() == null) {
            return null;
        }
        return tenantRepository.findById(user.getTenantId())
            .map(Tenant::getName)
            .orElse(null);
    }

    private AuthResponse.UserInfo toUserInfo(UserPrincipal principal, String tenantName) {
        return AuthResponse.UserInfo.builder()
            .id(principal.getId())
            .email(principal.getEmail())
            .firstName(principal.getFirstName())
            .lastName(principal.getLastName())
            .role(principal.getRole().name())
            .tenantId(principal.getTenantId())
            .tenantName(tenantName)
            .teacherId(principal.getTeacherId())
            .studentId(principal.getStudentId())
            .batchId(principal.getBatchId())
            .linkedStudentIds(principal.getLinkedStudentIds())
            .build();
    }

    private AuthResponse.UserInfo toUserInfo(User user, UserPrincipal principal, String tenantName) {
        return AuthResponse.UserInfo.builder()
            .id(user.getId())
            .email(user.getEmail())
            .firstName(user.getFirstName())
            .lastName(user.getLastName())
            .role(principal.getRole().name())
            .tenantId(user.getTenantId())
            .tenantName(tenantName)
            .teacherId(principal.getTeacherId())
            .studentId(principal.getStudentId())
            .batchId(principal.getBatchId())
            .linkedStudentIds(principal.getLinkedStudentIds())
            .build();
    }

    private void sendPasswordResetEmail(User user) {
        String resetToken = jwtTokenProvider.generatePasswordResetToken(user.getId(), user.getEmail());
        String resetLink = publicBaseUrl.replaceAll("/$", "") + "/reset-password?token=" + resetToken;
        String subject = "EDVEXA · Reset your password";
        String htmlBody = NotificationEmailTemplates.passwordResetHtml(user.getEmail(), resetLink);
        String textBody = NotificationEmailTemplates.passwordResetText(user.getEmail(), resetLink);

        try {
            emailProvider.sendHtmlEmail(user.getEmail(), subject, htmlBody, textBody);
        } catch (Exception e) {
            log.warn("Failed to send password reset email to {}: {}", user.getEmail(), e.getMessage());
        }
    }

    private void saveRefreshToken(Long userId, String token) {
        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUserId(userId);
        refreshToken.setTokenHash(hashToken(token));
        refreshToken.setExpiresAt(Instant.now().plusMillis(jwtTokenProvider.getRefreshTokenExpirationMs()));
        refreshTokenRepository.save(refreshToken);
    }

    private String hashToken(String token) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (Exception e) {
            throw new RuntimeException("Failed to hash token", e);
        }
    }
}
