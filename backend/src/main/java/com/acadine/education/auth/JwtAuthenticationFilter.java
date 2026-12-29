package com.acadine.education.auth;

import com.acadine.education.common.context.TenantContext;
import com.acadine.education.common.exception.InstituteInactiveException;
import com.acadine.education.common.security.UserPrincipal;
import com.acadine.education.tenant.entity.Tenant;
import com.acadine.education.tenant.repository.TenantRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider jwtTokenProvider;
    private final CustomUserDetailsService userDetailsService;
    private final TenantRepository tenantRepository;

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain) throws ServletException, IOException {

        try {
            String token = extractToken(request);
            if (token != null && jwtTokenProvider.validateToken(token)) {
                Long userId = jwtTokenProvider.getUserId(token);
                UserPrincipal principal = (UserPrincipal) userDetailsService.loadUserById(userId);

                if (!principal.isEnabled()) {
                    writeJsonError(response, HttpServletResponse.SC_UNAUTHORIZED, "ACCOUNT_DISABLED",
                        "This account has been deactivated. Contact your institute admin.");
                    return;
                }

                if (!principal.isSuperAdmin()) {
                    Long tenantId = principal.getTenantId();
                    if (tenantId == null) {
                        writeJsonError(response, HttpServletResponse.SC_FORBIDDEN, "ACCESS_DENIED",
                            "Institute user must belong to a tenant");
                        return;
                    }
                    if (!isTenantActive(tenantId)) {
                        writeJsonError(response, HttpServletResponse.SC_FORBIDDEN, "INSTITUTE_INACTIVE",
                            InstituteInactiveException.DEFAULT_MESSAGE);
                        return;
                    }
                    Long jwtTenantId = jwtTokenProvider.getTenantId(token);
                    if (jwtTenantId != null && !jwtTenantId.equals(tenantId)) {
                        writeJsonError(response, HttpServletResponse.SC_UNAUTHORIZED, "INVALID_CREDENTIALS",
                            "Tenant mismatch in token");
                        return;
                    }
                    TenantContext.setTenantId(tenantId);
                }

                UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(
                        principal, null, principal.getAuthorities());
                authentication.setDetails(
                    new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authentication);
            }

            filterChain.doFilter(request, response);
        } finally {
            TenantContext.clear();
        }
    }

    private boolean isTenantActive(Long tenantId) {
        return tenantRepository.findById(tenantId)
            .map(Tenant::getStatus)
            .map(status -> "ACTIVE".equalsIgnoreCase(status))
            .orElse(false);
    }

    private void writeJsonError(HttpServletResponse response, int status, String code, String message)
            throws IOException {
        response.setStatus(status);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        String escaped = message.replace("\\", "\\\\").replace("\"", "\\\"");
        response.getWriter().write(
            "{\"success\":false,\"error\":{\"code\":\"" + code + "\",\"message\":\"" + escaped + "\"}}");
    }

    private String extractToken(HttpServletRequest request) {
        String bearer = request.getHeader("Authorization");
        if (StringUtils.hasText(bearer) && bearer.startsWith("Bearer ")) {
            return bearer.substring(7);
        }
        return null;
    }
}
