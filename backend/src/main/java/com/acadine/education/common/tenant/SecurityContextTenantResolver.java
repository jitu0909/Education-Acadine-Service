package com.acadine.education.common.tenant;

import com.acadine.education.common.context.TenantContext;
import com.acadine.education.common.security.UserPrincipal;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/**
 * Resolves tenant from authenticated security context (JWT-backed UserPrincipal).
 * Never reads tenant_id from HTTP request parameters or body.
 */
@Component
public class SecurityContextTenantResolver implements TenantResolver {

    @Override
    public java.util.Optional<Long> resolveCurrentTenantId() {
        Long fromContext = TenantContext.getTenantId();
        if (fromContext != null) {
            return java.util.Optional.of(fromContext);
        }
        return getAuthenticatedPrincipal()
            .map(UserPrincipal::getTenantId)
            .filter(id -> id != null);
    }

    @Override
    public boolean isPlatformScope() {
        return getAuthenticatedPrincipal()
            .map(p -> p.isSuperAdmin() || p.getTenantId() == null)
            .orElse(false);
    }

    private java.util.Optional<UserPrincipal> getAuthenticatedPrincipal() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof UserPrincipal principal) {
            return java.util.Optional.of(principal);
        }
        return java.util.Optional.empty();
    }
}
