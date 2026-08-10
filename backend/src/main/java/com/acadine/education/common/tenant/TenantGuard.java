package com.acadine.education.common.tenant;

import com.acadine.education.common.entity.BaseTenantEntity;
import com.acadine.education.common.exception.ResourceNotFoundException;
import com.acadine.education.common.context.TenantContext;
import org.springframework.stereotype.Component;

/**
 * Central guard for multi-tenant data access.
 * All tenant-owned service operations should use this class.
 */
@Component
public class TenantGuard {

    private final TenantResolver tenantResolver;

    public TenantGuard(TenantResolver tenantResolver) {
        this.tenantResolver = tenantResolver;
    }

    public Long requireTenantId() {
        return tenantResolver.resolveCurrentTenantId()
            .orElseThrow(() -> new IllegalStateException(
                "Tenant context is required. User must belong to an institute."));
    }

    public void assertSameTenant(BaseTenantEntity entity) {
        Long current = requireTenantId();
        if (!current.equals(entity.getTenantId())) {
            throw new ResourceNotFoundException(entity.getClass().getSimpleName(), entity.getId());
        }
    }

    public void assertSameTenant(Long entityTenantId, Long entityId, String entityName) {
        Long current = requireTenantId();
        if (!current.equals(entityTenantId)) {
            throw new ResourceNotFoundException(entityName, entityId);
        }
    }

    public void bindTenantContextFromResolver() {
        tenantResolver.resolveCurrentTenantId().ifPresent(TenantContext::setTenantId);
    }
}
