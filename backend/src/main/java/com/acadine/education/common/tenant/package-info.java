/**
 * Multi-tenant isolation for Education Acadine (Phase 1).
 *
 * <p>Rules enforced in code:
 * <ul>
 *   <li>{@code tenant_id} on every tenant-owned row — see {@link com.acadine.education.common.entity.BaseTenantEntity}</li>
 *   <li>Tenant resolved from JWT / {@link com.acadine.education.common.security.UserPrincipal}, never from HTTP input</li>
 *   <li>Repositories extend {@link com.acadine.education.common.repository.TenantAwareRepository}</li>
 *   <li>Future DB-per-tenant: {@link TenantConnectionProvider} + {@link TenantResolver}</li>
 * </ul>
 */
package com.acadine.education.common.tenant;
