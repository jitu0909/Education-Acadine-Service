package com.acadine.education.common.tenant;

/**
 * Resolves the active tenant for the current request.
 * Phase 1: JWT / authenticated user (shared PostgreSQL).
 * Future: subdomain, header, or database-per-tenant routing via {@link TenantConnectionProvider}.
 */
public interface TenantResolver {

    /**
     * @return current tenant id from security context, or empty for platform (SUPER_ADMIN) scope
     */
    java.util.Optional<Long> resolveCurrentTenantId();

    boolean isPlatformScope();
}
