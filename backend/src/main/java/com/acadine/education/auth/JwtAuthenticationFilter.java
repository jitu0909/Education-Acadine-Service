package com.acadine.education.auth;

import com.acadine.education.common.context.TenantContext;
import com.acadine.education.common.security.UserPrincipal;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider jwtTokenProvider;
    private final CustomUserDetailsService userDetailsService;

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
                    response.sendError(HttpServletResponse.SC_UNAUTHORIZED,
                        "This account has been deactivated. Contact your institute admin.");
                    return;
                }

                UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(
                        principal, null, principal.getAuthorities());
                authentication.setDetails(
                    new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authentication);

                if (!principal.isSuperAdmin()) {
                    Long tenantId = principal.getTenantId();
                    if (tenantId == null) {
                        response.sendError(HttpServletResponse.SC_FORBIDDEN,
                            "Institute user must belong to a tenant");
                        return;
                    }
                    Long jwtTenantId = jwtTokenProvider.getTenantId(token);
                    if (jwtTenantId != null && !jwtTenantId.equals(tenantId)) {
                        response.sendError(HttpServletResponse.SC_UNAUTHORIZED,
                            "Tenant mismatch in token");
                        return;
                    }
                    TenantContext.setTenantId(tenantId);
                }
            }

            filterChain.doFilter(request, response);
        } finally {
            TenantContext.clear();
        }
    }

    private String extractToken(HttpServletRequest request) {
        String bearer = request.getHeader("Authorization");
        if (StringUtils.hasText(bearer) && bearer.startsWith("Bearer ")) {
            return bearer.substring(7);
        }
        return null;
    }
}
