package com.acadine.education.auth;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Component
public class JwtTokenProvider {

    public static final String PASSWORD_RESET_PURPOSE = "password_reset";

    private final SecretKey key;
    private final long accessTokenExpirationMs;
    private final long refreshTokenExpirationMs;
    private final long passwordResetTokenExpirationMs;

    private static final String DEV_FALLBACK_SECRET =
        "acadine-dev-secret-change-in-production-min-256-bits-long-key-here";

    public JwtTokenProvider(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.access-token-expiration-ms}") long accessTokenExpirationMs,
            @Value("${app.jwt.refresh-token-expiration-ms}") long refreshTokenExpirationMs,
            @Value("${app.jwt.password-reset-token-expiration-ms:3600000}") long passwordResetTokenExpirationMs) {
        this.key = Keys.hmacShaKeyFor(resolveSecretBytes(secret));
        this.accessTokenExpirationMs = accessTokenExpirationMs;
        this.refreshTokenExpirationMs = refreshTokenExpirationMs;
        this.passwordResetTokenExpirationMs = passwordResetTokenExpirationMs;
    }

    public String generateAccessToken(Long userId, String email, String role, Long tenantId) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("role", role);
        if (tenantId != null) {
            claims.put("tenantId", tenantId);
        }
        return buildToken(claims, userId.toString(), email, accessTokenExpirationMs);
    }

    public String generateRefreshToken(Long userId, String email) {
        return buildToken(new HashMap<>(), userId.toString(), email, refreshTokenExpirationMs);
    }

    public String generatePasswordResetToken(Long userId, String email) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("purpose", PASSWORD_RESET_PURPOSE);
        return buildToken(claims, userId.toString(), email, passwordResetTokenExpirationMs);
    }

    public boolean isPasswordResetToken(String token) {
        try {
            Claims claims = parseToken(token);
            return PASSWORD_RESET_PURPOSE.equals(claims.get("purpose", String.class));
        } catch (Exception e) {
            return false;
        }
    }

    private String buildToken(Map<String, Object> claims, String subject, String email, long expiration) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + expiration);
        return Jwts.builder()
            .claims(claims)
            .subject(subject)
            .claim("email", email)
            .issuedAt(now)
            .expiration(expiry)
            .signWith(key)
            .compact();
    }

    public Claims parseToken(String token) {
        return Jwts.parser()
            .verifyWith(key)
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }

    public boolean validateToken(String token) {
        try {
            parseToken(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public Long getUserId(String token) {
        return Long.parseLong(parseToken(token).getSubject());
    }

    public String getRole(String token) {
        return parseToken(token).get("role", String.class);
    }

    public Long getTenantId(String token) {
        Claims claims = parseToken(token);
        Object tenantId = claims.get("tenantId");
        if (tenantId == null) {
            return null;
        }
        return Long.valueOf(tenantId.toString());
    }

    public long getRefreshTokenExpirationMs() {
        return refreshTokenExpirationMs;
    }

    static byte[] resolveSecretBytes(String configuredSecret) {
        String secret = configuredSecret == null || configuredSecret.isBlank()
            ? DEV_FALLBACK_SECRET
            : configuredSecret.trim();
        byte[] bytes = secret.getBytes(StandardCharsets.UTF_8);
        if (bytes.length < 32) {
            throw new IllegalStateException(
                "JWT_SECRET must be at least 32 bytes for HS256. "
                    + "Set a long random JWT_SECRET in Render environment variables.");
        }
        return bytes;
    }
}
