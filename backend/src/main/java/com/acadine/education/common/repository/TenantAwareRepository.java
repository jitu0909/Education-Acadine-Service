package com.acadine.education.common.repository;

import com.acadine.education.common.context.TenantContext;
import com.acadine.education.common.entity.BaseTenantEntity;
import com.acadine.education.common.exception.ResourceNotFoundException;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.NoRepositoryBean;

import java.util.List;
import java.util.Optional;

/**
 * Base repository for tenant-owned entities.
 * All queries automatically scoped to current tenant from JWT.
 * Super Admin bypasses tenant filter via service layer checks.
 */
@NoRepositoryBean
public interface TenantAwareRepository<T extends BaseTenantEntity>
        extends JpaRepository<T, Long> {

    List<T> findAllByTenantId(Long tenantId);

    Optional<T> findByIdAndTenantId(Long id, Long tenantId);

    default List<T> findAllForCurrentTenant() {
        Long tenantId = requireTenantId();
        return findAllByTenantId(tenantId);
    }

    default Optional<T> findByIdForCurrentTenant(Long id) {
        Long tenantId = requireTenantId();
        return findByIdAndTenantId(id, tenantId);
    }

    default T getByIdForCurrentTenant(Long id) {
        return findByIdForCurrentTenant(id)
            .orElseThrow(() -> new ResourceNotFoundException(getEntityName(), id));
    }

    default void deleteByIdForCurrentTenant(Long id) {
        delete(getByIdForCurrentTenant(id));
    }

    default Long requireTenantId() {
        Long tenantId = TenantContext.getTenantId();
        if (tenantId == null) {
            throw new IllegalStateException("Tenant context is required for this operation");
        }
        return tenantId;
    }

    default String getEntityName() {
        return "Resource";
    }
}
