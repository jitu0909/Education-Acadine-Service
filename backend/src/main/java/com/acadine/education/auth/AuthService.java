package com.acadine.education.auth;

import com.acadine.education.auth.dto.AuthResponse;
import com.acadine.education.auth.dto.LoginRequest;
import com.acadine.education.common.dto.ApiResponse;
import com.acadine.education.common.security.UserPrincipal;
import com.acadine.education.tenant.entity.Tenant;
import com.acadine.education.tenant.repository.TenantRepository;
import com.acadine.education.user.entity.RefreshToken;
import com.acadine.education.user.entity.User;
import com.acadine.education.user.repository.RefreshTokenRepository;
import com.acadine.education.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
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

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserRepository userRepository;
    private final TenantRepository tenantRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));

        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        User user = userRepository.findById(principal.getId()).orElseThrow();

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

    public AuthResponse.UserInfo getCurrentUser(UserPrincipal principal) {
        String tenantName = null;
        if (principal.getTenantId() != null) {
            tenantName = tenantRepository.findById(principal.getTenantId())
                .map(Tenant::getName)
                .orElse(null);
        }

        return toUserInfo(principal, tenantName);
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
