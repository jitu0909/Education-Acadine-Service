package com.acadine.education.common.context;

/**
 * Thread-local holder for the current request's tenant ID.
 * Set by {@link com.acadine.education.auth.JwtAuthenticationFilter} from the
 * authenticated user's institute (never from request body or query params).
 * Cleared after every request to prevent leakage.
 *
 * Future: TenantResolver can route to different datasources
 * based on this tenant ID for database-per-tenant migration.
 */
public final class TenantContext {

    private static final ThreadLocal<Long> CURRENT_TENANT = new ThreadLocal<>();

    private TenantContext() {}

    public static void setTenantId(Long tenantId) {
        CURRENT_TENANT.set(tenantId);
    }

    public static Long getTenantId() {
        return CURRENT_TENANT.get();
    }

    public static boolean hasTenant() {
        return CURRENT_TENANT.get() != null;
    }

    public static void clear() {
        CURRENT_TENANT.remove();
    }
}
