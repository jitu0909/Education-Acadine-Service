package com.acadine.education.common.entity;

import com.acadine.education.common.context.TenantContext;
import jakarta.persistence.Column;
import jakarta.persistence.MappedSuperclass;
import jakarta.persistence.PrePersist;
import lombok.Getter;
import lombok.Setter;

/**
 * Base class for all tenant-owned entities.
 * Automatically sets tenant_id from TenantContext on persist.
 * Never accept tenant_id from API request body.
 */
@Getter
@Setter
@MappedSuperclass
public abstract class BaseTenantEntity extends BaseEntity {

    @Column(name = "tenant_id", nullable = false, updatable = false)
    private Long tenantId;

    @PrePersist
    protected void assignTenant() {
        onCreate();
        if (tenantId == null) {
            Long currentTenantId = TenantContext.getTenantId();
            if (currentTenantId == null) {
                throw new IllegalStateException(
                    "Cannot persist tenant-owned entity without tenant context");
            }
            tenantId = currentTenantId;
        }
    }
}
