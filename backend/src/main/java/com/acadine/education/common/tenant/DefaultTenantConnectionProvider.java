package com.acadine.education.common.tenant;

import org.springframework.stereotype.Component;

/**
 * Phase 1: single shared PostgreSQL database for all tenants.
 */
@Component
public class DefaultTenantConnectionProvider implements TenantConnectionProvider {

    public static final String DEFAULT_KEY = "default";

    @Override
    public String resolveDataSourceKey(Long tenantId) {
        return DEFAULT_KEY;
    }
}
