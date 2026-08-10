package com.acadine.education.common.tenant;

/**
 * Future: routes JDBC connections to tenant-specific PostgreSQL databases.
 * Phase 1: always returns the default shared datasource.
 * Business services must never call this directly — use {@link TenantContext} only.
 */
public interface TenantConnectionProvider {

    /**
     * Lookup key for routing datasource. Phase 1 always "default".
     */
    String resolveDataSourceKey(Long tenantId);
}
